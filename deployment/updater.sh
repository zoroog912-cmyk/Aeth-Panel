#!/usr/bin/env bash
# =============================================================================
# Krypton Hosting Panel Updater (Pterodactyl v1, Ubuntu 22.04/24.04, Debian 12+)
#
# Interactively asks for GitHub repository details (repository URL, branch,
# username and token), fetches and applies the update, installs PHP and
# frontend dependencies, rebuilds assets when needed, runs database
# migrations/seeds, fixes permissions, clears caches, restarts services and
# verifies the panel responds. If anything fails, the previous commit and
# dependencies are restored automatically.
#
# Usage:
#   sudo bash deployment/updater.sh
#
# GitHub token is only used for the current run (via GIT_ASKPASS) and is
# never written to disk or embedded in the repository remote URL.
# =============================================================================

set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONFIG_DIR="/etc/pterodactyl"
DEPLOYMENT_CONF="${CONFIG_DIR}/deployment.conf"
UPDATER_CONF="${CONFIG_DIR}/updater.conf"
DEFAULT_REPO_URL="https://github.com/pterodactyl/panel.git"
DEFAULT_BRANCH="1.0-develop"

WEB_USER="${WEB_USER:-www-data}"
WEB_GROUP="${WEB_GROUP:-www-data}"
PHP_VERSION="${PHP_VERSION:-8.3}"
PHP_BIN="${PHP_BIN:-}"
PHP_FPM_SERVICE="${PHP_FPM_SERVICE:-php${PHP_VERSION}-fpm}"
QUEUE_SERVICE="${QUEUE_SERVICE:-pterodactyl-queue.service}"
NGINX_SERVICE="nginx"
INSTALL_DIR="${INSTALL_DIR:-}"
PANEL_URL="${PANEL_URL:-}"
PANEL_DOMAIN="${PANEL_DOMAIN:-}"
HTTPS_ENABLED="${HTTPS_ENABLED:-}"
HTTPS_MODE="${HTTPS_MODE:-}"
DB_MODE="${DB_MODE:-}"
MYSQL_SERVICE="${MYSQL_SERVICE:-}"
REDIS_MODE="${REDIS_MODE:-}"
REDIS_SERVICE="${REDIS_SERVICE:-}"
QUEUE_DRIVER="${QUEUE_DRIVER:-}"

TMP_DIR=""
UPDATE_ACTIVE="false"
MAINTENANCE_ON="false"
MIGRATIONS_APPLIED=0
PREV_COMMIT=""
PREV_BRANCH=""
TARGET_COMMIT=""
GIT_REPO_URL=""
GIT_BRANCH=""
GIT_USERNAME=""
GIT_TOKEN=""
ASKPASS_FILE=""
COMPOSER_BIN="/usr/local/bin/composer"
BACKUP_ENV=""
BACKUP_DEPLOYMENT=""
BACKUP_ASSETS=""
SOCIAL_PROVIDER_CONFIGURED="false"
GOOGLE_ENABLED="false"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_ENABLED="false"
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
DISCORD_ENABLED="false"
DISCORD_CLIENT_ID=""
DISCORD_CLIENT_SECRET=""

if [[ -t 1 ]]; then
    C_RESET=$'\033[0m'
    C_BLUE=$'\033[1;34m'
    C_GREEN=$'\033[1;32m'
    C_YELLOW=$'\033[1;33m'
    C_RED=$'\033[1;31m'
else
    C_RESET=""
    C_BLUE=""
    C_GREEN=""
    C_YELLOW=""
    C_RED=""
fi

info()  { printf '%s[INFO]%s %s\n' "${C_BLUE}" "${C_RESET}" "$*"; }
ok()    { printf '%s[ OK ]%s %s\n' "${C_GREEN}" "${C_RESET}" "$*"; }
warn()  { printf '%s[WARN]%s %s\n' "${C_YELLOW}" "${C_RESET}" "$*" >&2; }
error() { printf '%s[FAIL]%s %s\n' "${C_RED}" "${C_RESET}" "$*" >&2; }
step()  { printf '\n%s==> %s%s\n' "${C_BLUE}" "$*" "${C_RESET}"; }
die()   { error "$*"; exit 1; }

usage() {
    cat <<'EOF'
Krypton Hosting Panel Updater (Pterodactyl v1)

Usage:
  sudo bash deployment/updater.sh
  sudo bash deployment/updater.sh --help

The updater asks for the GitHub repository URL, branch, username, and token
every run. The token is used only for this run and is never saved.

Optional environment variable:
  PTERODACTYL_DIR=/path/to/panel   Override the detected installation directory.
EOF
}

case "${1:-}" in
    --help|-h)
        usage
        exit 0
        ;;
    "")
        ;;
    *)
        error "Unknown option: $1"
        usage
        exit 2
        ;;
esac

if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
    die "Run this updater as root: sudo bash deployment/updater.sh"
fi

cleanup() {
    if [[ -n "${TMP_DIR}" && -d "${TMP_DIR}" ]]; then
        rm -rf "${TMP_DIR}" 2>/dev/null || true
    fi
}
trap cleanup EXIT

prompt_value() {
    local __var="$1"
    local __text="$2"
    local __default="${3-}"
    local __answer
    if [[ -n "${__default}" ]]; then
        read -rp "${__text} [${__default}]: " __answer
        __answer="${__answer:-${__default}}"
    else
        read -rp "${__text}: " __answer
    fi
    printf -v "${__var}" '%s' "${__answer}"
}

prompt_secret() {
    local __var="$1"
    local __text="$2"
    local __answer
    read -rsp "${__text}: " __answer
    printf '\n' >&2
    printf -v "${__var}" '%s' "${__answer}"
}

confirm() {
    local __text="$1"
    local __default="${2:-y}"
    local __hint="[Y/n]"
    local __answer
    if [[ "${__default}" =~ ^[Nn]$ ]]; then
        __hint="[y/N]"
    fi
    while true; do
        read -rp "${__text} ${__hint}: " __answer
        __answer="${__answer:-${__default}}"
        case "${__answer,,}" in
            y|yes) return 0 ;;
            n|no)  return 1 ;;
            *)     warn "Please answer yes or no." ;;
        esac
    done
}

valid_repo_url() {
    local u="$1"
    if [[ "${u}" =~ ^https?://[A-Za-z0-9.-]+(:[0-9]+)?/[A-Za-z0-9._~/-]+$ ]]; then
        return 0
    fi
    if [[ "${u}" =~ ^git@[A-Za-z0-9.-]+:[A-Za-z0-9._~/-]+$ ]]; then
        return 0
    fi
    if [[ "${u}" =~ ^ssh://git@[A-Za-z0-9.-]+(:[0-9]+)?/[A-Za-z0-9._~/-]+$ ]]; then
        return 0
    fi
    return 1
}

valid_branch() {
    local b="$1"
    [[ -n "${b}" && "${b}" != -* ]] || return 1
    git check-ref-format --branch "${b}" >/dev/null 2>&1
}

env_escape() {
    local v="$1"
    if [[ "${v}" =~ ^[A-Za-z0-9_.@+/:-]*$ ]]; then
        printf '%s' "${v}"
    else
        v="${v//\\/\\\\}"
        v="${v//\"/\\\"}"
        v="${v//\$/\\\$}"
        printf '"%s"' "${v}"
    fi
}

set_env_value() {
    local key="$1"
    local value="$2"
    local escaped file="${INSTALL_DIR}/.env"
    escaped="$(env_escape "${value}")"
    KEY="${key}" VALUE="${escaped}" awk '
        BEGIN { k = ENVIRON["KEY"]; v = ENVIRON["VALUE"]; found = 0 }
        index($0, k "=") == 1 {
            if (!found) { print k "=" v; found = 1 }
            next
        }
        { print }
        END { if (!found) print k "=" v }
    ' "${file}" > "${file}.tmp"
    mv "${file}.tmp" "${file}"
}

normalize_branding_env() {
    local key="$1"
    local desired="$2"
    local current
    current="$(grep -E "^${key}=" "${INSTALL_DIR}/.env" 2>/dev/null | tail -n 1 | cut -d= -f2- || true)"
    current="${current%\"}"
    current="${current#\"}"
    current="${current%\'}"
    current="${current#\'}"
    case "${current,,}" in
        ""|"pterodactyl"|"pterodactyl panel"|"aethcloud"|"aethcloud panel"|"aeth cloud")
            set_env_value "${key}" "${desired}"
            ;;
    esac
}

configure_social_provider() {
    local choice provider label redirect_uri client_id secret
    while true; do
        printf '\nChoose the social provider used to sign in to the panel:\n'
        printf '  1) Google\n  2) GitHub\n  3) Discord\n'
        prompt_value choice "Provider [1-3]" "1"
        case "${choice,,}" in
            1|google)
                provider="google"
                label="Google"
                break
                ;;
            2|github)
                provider="github"
                label="GitHub"
                break
                ;;
            3|discord)
                provider="discord"
                label="Discord"
                break
                ;;
            *)
                warn "Choose 1, 2, or 3."
                ;;
        esac
    done

    redirect_uri="${PANEL_URL}/auth/${provider}/callback"
    info "Authorized redirect URI for ${label}: ${redirect_uri}"
    while true; do
        prompt_value client_id "${label} OAuth Client ID" ""
        if [[ -n "${client_id}" && ! "${client_id}" =~ [[:space:]] ]]; then
            break
        fi
        warn "Enter the ${label} OAuth Client ID."
    done
    while true; do
        prompt_secret secret "${label} OAuth Client Secret"
        if [[ -n "${secret}" && ! "${secret}" =~ [[:space:]] ]]; then
            break
        fi
        warn "Enter the ${label} OAuth Client Secret."
    done

    case "${provider}" in
        google)
            GOOGLE_ENABLED="true"
            GOOGLE_CLIENT_ID="${client_id}"
            GOOGLE_CLIENT_SECRET="${secret}"
            ;;
        github)
            GITHUB_ENABLED="true"
            GITHUB_CLIENT_ID="${client_id}"
            GITHUB_CLIENT_SECRET="${secret}"
            ;;
        discord)
            DISCORD_ENABLED="true"
            DISCORD_CLIENT_ID="${client_id}"
            DISCORD_CLIENT_SECRET="${secret}"
            ;;
    esac

    SOCIAL_PROVIDER_CONFIGURED="true"
    ok "Configured ${label} social sign-in (redirect URI: ${redirect_uri})."
}

is_panel_dir() {
    local d="$1"
    [[ -n "${d}" && -f "${d}/artisan" && -f "${d}/composer.json" && -f "${d}/.env" ]]
}

# =============================================================================
# Locate the installation and load deployment metadata
# =============================================================================
if [[ -r "${DEPLOYMENT_CONF}" ]]; then
    # shellcheck disable=SC1090
    . "${DEPLOYMENT_CONF}"
fi

if [[ -n "${PTERODACTYL_DIR:-}" ]]; then
    CANDIDATE_DIR="${PTERODACTYL_DIR}"
elif [[ -n "${INSTALL_DIR}" ]] && is_panel_dir "${INSTALL_DIR}"; then
    CANDIDATE_DIR="${INSTALL_DIR}"
elif is_panel_dir "${SCRIPT_DIR}/.."; then
    CANDIDATE_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
elif is_panel_dir "$(pwd)"; then
    CANDIDATE_DIR="$(pwd)"
elif is_panel_dir "/var/www/pterodactyl"; then
    CANDIDATE_DIR="/var/www/pterodactyl"
else
    die "Could not find a Pterodactyl installation. Run this script from the panel directory (for example /var/www/pterodactyl/deployment/updater.sh) or set PTERODACTYL_DIR."
fi

INSTALL_DIR="$(cd "${CANDIDATE_DIR}" && pwd)"
if ! is_panel_dir "${INSTALL_DIR}"; then
    die "Invalid installation directory: ${INSTALL_DIR} (expected artisan, composer.json and .env)."
fi

if [[ -z "${PHP_BIN}" || ! -x "${PHP_BIN}" ]]; then
    PHP_BIN="$(command -v "php${PHP_VERSION}" 2>/dev/null || command -v php 2>/dev/null || true)"
fi
[[ -n "${PHP_BIN}" && -x "${PHP_BIN}" ]] || die "PHP was not found. Install PHP ${PHP_VERSION} (or run deployment/installer.sh)."
if ! "${PHP_BIN}" -r 'exit(PHP_VERSION_ID >= 80200 ? 0 : 1);'; then
    die "PHP 8.2 or newer is required; found ${PHP_BIN} ($("${PHP_BIN}" -r 'echo PHP_VERSION;'))."
fi

if [[ -z "${PHP_FPM_SERVICE}" ]]; then
    PHP_FPM_SERVICE="php${PHP_VERSION}-fpm"
fi
if [[ -z "${QUEUE_SERVICE}" ]]; then
    QUEUE_SERVICE="pterodactyl-queue.service"
fi

export PHP_BINARY="${PHP_BIN}"
export COMPOSER_ALLOW_SUPERUSER=1

command -v git >/dev/null 2>&1 || die "git is required but was not found."
command -v curl >/dev/null 2>&1 || die "curl is required but was not found."

git_run() {
    git -c safe.directory="${INSTALL_DIR}" -C "${INSTALL_DIR}" "$@"
}

if ! git_run rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    info "${INSTALL_DIR} is not a git repository; initializing git and creating a local snapshot for updates/rollback..."
    git_run init -q || die "Failed to initialize a git repository in ${INSTALL_DIR}."
    git_run config user.email "pterodactyl-updater@localhost" || die "Failed to configure git user email."
    git_run config user.name "Pterodactyl Updater" || die "Failed to configure git user name."
    git_run symbolic-ref HEAD refs/heads/pterodactyl-snapshot || die "Failed to initialize the snapshot branch."
    SNAPSHOT_EXCLUDES=(
        ':(exclude)deployment'
        ':(exclude)public/assets'
        ':(exclude).env'
        ':(exclude)vendor'
        ':(exclude)node_modules'
        ':(exclude)storage'
        ':(exclude)bootstrap/cache'
    )
    if [[ "${INSTALL_DIR}" == "/var/www" ]]; then
        SNAPSHOT_EXCLUDES+=(':(exclude)html')
    fi
    if ! git_run add -A -- . "${SNAPSHOT_EXCLUDES[@]}"; then
        die "Failed to stage files for the local snapshot."
    fi
    if ! git_run commit -q -m "Pre-update local snapshot $(date -u +%Y-%m-%dT%H:%M:%SZ)"; then
        die "Failed to create the local snapshot commit."
    fi
    chown -R "${WEB_USER}:${WEB_GROUP}" "${INSTALL_DIR}/.git" 2>/dev/null || true
    ok "Local git snapshot created."
fi

run_as_web() {
    if command -v runuser >/dev/null 2>&1; then
        runuser -u "${WEB_USER}" -- "$@"
    else
        sudo -u "${WEB_USER}" -- "$@"
    fi
}

fix_permissions() {
    mkdir -p \
        "${INSTALL_DIR}/bootstrap/cache" \
        "${INSTALL_DIR}/storage/app/private" \
        "${INSTALL_DIR}/storage/app/public" \
        "${INSTALL_DIR}/storage/framework/cache/data" \
        "${INSTALL_DIR}/storage/framework/sessions" \
        "${INSTALL_DIR}/storage/framework/views" \
        "${INSTALL_DIR}/storage/logs"
    if [[ "${INSTALL_DIR}" == "/var/www" ]]; then
        # /var/www/html is the default Nginx page and is not part of the panel; leave it untouched.
        find "${INSTALL_DIR}" -mindepth 1 -maxdepth 1 ! -name 'html' -exec chown -R "${WEB_USER}:${WEB_GROUP}" {} +
    else
        chown -R "${WEB_USER}:${WEB_GROUP}" "${INSTALL_DIR}"
    fi
    chmod -R 755 "${INSTALL_DIR}/storage" "${INSTALL_DIR}/bootstrap/cache"
    if [[ -f "${INSTALL_DIR}/.env" ]]; then
        chown "${WEB_USER}:${WEB_GROUP}" "${INSTALL_DIR}/.env"
        chmod 0640 "${INSTALL_DIR}/.env"
    fi
    if [[ -d "${INSTALL_DIR}/deployment" ]]; then
        chmod 0755 "${INSTALL_DIR}/deployment" 2>/dev/null || true
        chmod 0755 "${INSTALL_DIR}/deployment/installer.sh" "${INSTALL_DIR}/deployment/updater.sh" 2>/dev/null || true
    fi
}

# =============================================================================
# GitHub prompts
# =============================================================================
SAVED_GIT_REPO_URL=""
SAVED_GIT_BRANCH=""
SAVED_GIT_USERNAME=""
if [[ -r "${UPDATER_CONF}" ]]; then
    # shellcheck disable=SC1090
    . "${UPDATER_CONF}"
fi

CURRENT_BRANCH="$(git_run symbolic-ref --quiet --short HEAD 2>/dev/null || true)"
if [[ "${CURRENT_BRANCH}" == "pterodactyl-snapshot" || "${SAVED_GIT_BRANCH}" == "pterodactyl-snapshot" ]]; then
    # Local snapshot branch only exists on this server; never offer it as a remote branch.
    CURRENT_BRANCH=""
    SAVED_GIT_BRANCH=""
fi
ORIGIN_URL="$(git_run remote get-url origin 2>/dev/null || true)"
if [[ "${ORIGIN_URL}" =~ ^https?://[^/@]+@ ]]; then
    ORIGIN_URL=""
fi
DEFAULT_REPO="${SAVED_GIT_REPO_URL:-${ORIGIN_URL:-${DEFAULT_REPO_URL}}}"
DEFAULT_BRANCH_CHOICE="${SAVED_GIT_BRANCH:-${CURRENT_BRANCH:-${DEFAULT_BRANCH}}}"
DEFAULT_USER="${SAVED_GIT_USERNAME:-}"

step "GitHub update source"
printf 'Installation: %s\n' "${INSTALL_DIR}"
printf 'Current commit: %s\n' "$(git_run log -1 --oneline 2>/dev/null || echo 'unknown')"
printf 'Leave username and token blank for a public repository.\n'

while true; do
    prompt_value GIT_REPO_URL "GitHub repository URL" "${DEFAULT_REPO}"
    if valid_repo_url "${GIT_REPO_URL}"; then
        break
    fi
    warn "Enter a valid git URL such as https://github.com/owner/repo.git (do not embed credentials in the URL)."
done

while true; do
    prompt_value GIT_BRANCH "Branch to update from" "${DEFAULT_BRANCH_CHOICE}"
    if valid_branch "${GIT_BRANCH}"; then
        break
    fi
    warn "Enter a valid branch name (for example 1.0-develop or main)."
done

prompt_value GIT_USERNAME "GitHub username (optional for public repositories)" "${DEFAULT_USER}"
prompt_secret GIT_TOKEN "GitHub token / password (hidden, blank for public; not saved)"
if [[ -n "${GIT_TOKEN}" && -z "${GIT_USERNAME}" ]]; then
    warn "A GitHub username is required when using a token."
    while [[ -z "${GIT_USERNAME}" ]]; do
        prompt_value GIT_USERNAME "GitHub username" ""
    done
fi
if [[ -n "${GIT_TOKEN}" && ! "${GIT_REPO_URL}" =~ ^https?:// ]]; then
    warn "Token authentication only works with an https:// repository URL; the SSH URL will use your SSH keys."
fi

mkdir -p "${CONFIG_DIR}"
{
    echo "# Pterodactyl updater defaults generated by deployment/updater.sh"
    echo "# The GitHub token is never stored in this file."
    printf 'SAVED_GIT_REPO_URL=%q\n' "${GIT_REPO_URL}"
    printf 'SAVED_GIT_BRANCH=%q\n' "${GIT_BRANCH}"
    printf 'SAVED_GIT_USERNAME=%q\n' "${GIT_USERNAME}"
} > "${UPDATER_CONF}"
chmod 0600 "${UPDATER_CONF}"
chown root:root "${UPDATER_CONF}" 2>/dev/null || true

# =============================================================================
# Update helper functions
# =============================================================================
prepare_tmp_dir() {
    if [[ -z "${TMP_DIR}" || ! -d "${TMP_DIR}" ]]; then
        TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/pterodactyl-update.XXXXXX")"
        chmod 0700 "${TMP_DIR}"
    fi
}

prepare_askpass() {
    prepare_tmp_dir
    if [[ -n "${GIT_USERNAME}" || -n "${GIT_TOKEN}" ]]; then
        ASKPASS_FILE="${TMP_DIR}/askpass.sh"
        cat > "${ASKPASS_FILE}" <<'ASKPASS'
#!/usr/bin/env bash
case "$1" in
    *[Uu]sername*) printf '%s\n' "${PTERODACTYL_GIT_USERNAME:-}" ;;
    *) printf '%s\n' "${PTERODACTYL_GIT_TOKEN:-}" ;;
esac
ASKPASS
        chmod 0700 "${ASKPASS_FILE}"
    fi
}

git_remote() {
    if [[ -n "${ASKPASS_FILE}" && -f "${ASKPASS_FILE}" ]]; then
        GIT_ASKPASS="${ASKPASS_FILE}" \
        GIT_TERMINAL_PROMPT=0 \
        GIT_SSH_COMMAND="${GIT_SSH_COMMAND:-ssh -o BatchMode=yes}" \
        PTERODACTYL_GIT_USERNAME="${GIT_USERNAME}" \
        PTERODACTYL_GIT_TOKEN="${GIT_TOKEN}" \
        git -c safe.directory="${INSTALL_DIR}" -C "${INSTALL_DIR}" "$@"
    else
        GIT_TERMINAL_PROMPT=0 \
        GIT_SSH_COMMAND="${GIT_SSH_COMMAND:-ssh -o BatchMode=yes}" \
        git -c safe.directory="${INSTALL_DIR}" -C "${INSTALL_DIR}" "$@"
    fi
}

ensure_composer_lock_dependencies() {
    local lock_file="${INSTALL_DIR}/composer.lock"

    if [[ -f "${lock_file}" ]] && ! grep -q '"name": "laravel/socialite"' "${lock_file}"; then
        info "Updating composer.lock to include the social authentication package..."
        if ! (cd "${INSTALL_DIR}" && COMPOSER_ALLOW_SUPERUSER=1 PHP_BINARY="${PHP_BIN}" \
            "${PHP_BIN}" -d memory_limit=-1 "${COMPOSER_BIN}" update laravel/socialite \
            --with-dependencies --prefer-dist --no-interaction --no-progress --no-dev); then
            return 1
        fi
    fi
}

ensure_composer() {
    if [[ -x "${COMPOSER_BIN}" ]] && "${PHP_BIN}" "${COMPOSER_BIN}" --version 2>/dev/null | grep -q 'Composer version 2\.'; then
        return 0
    fi
    info "Composer was not found; downloading Composer..."
    local expected actual
    expected="$(curl -fsSL https://composer.github.io/installer.sig)" || return 1
    prepare_tmp_dir
    curl -fsSL https://getcomposer.org/installer -o "${TMP_DIR}/composer-setup.php" || return 1
    actual="$("${PHP_BIN}" -r 'echo hash_file("sha384", $argv[1]);' "${TMP_DIR}/composer-setup.php")" || return 1
    if [[ "${expected}" != "${actual}" ]]; then
        error "Composer installer signature verification failed."
        return 1
    fi
    "${PHP_BIN}" "${TMP_DIR}/composer-setup.php" --quiet --install-dir=/usr/local/bin --filename=composer || return 1
    chmod 0755 "${COMPOSER_BIN}"
}

ensure_node_yarn() {
    local node_major=0
    if command -v node >/dev/null 2>&1; then
        node_major="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
    fi
    if ! command -v node >/dev/null 2>&1 || (( ${node_major:-0} < 22 )); then
        info "Installing Node.js 22..."
        prepare_tmp_dir
        curl -fsSL https://deb.nodesource.com/setup_22.x -o "${TMP_DIR}/nodesource_setup.sh" || return 1
        bash "${TMP_DIR}/nodesource_setup.sh" || return 1
        DEBIAN_FRONTEND=noninteractive apt-get install -y nodejs || return 1
    fi
    local yarn_major=""
    if command -v yarn >/dev/null 2>&1; then
        yarn_major="$(yarn --version 2>/dev/null | cut -d. -f1 || true)"
    fi
    if [[ "${yarn_major}" != "1" ]]; then
        info "Installing Yarn Classic..."
        npm install -g yarn@1.22.22 --no-audit --no-fund || return 1
        hash -r
    fi
    ok "Node.js $(node --version) and Yarn $(yarn --version) are ready."
}

yarn_install_dependencies() {
    local dir="$1"
    local node_opts="--dns-result-order=ipv4first"
    if [[ -n "${NODE_OPTIONS:-}" ]]; then
        node_opts="${NODE_OPTIONS} ${node_opts}"
    fi
    local attempt
    for attempt in 1 2; do
        if (cd "${dir}" && \
            NODE_OPTIONS="${node_opts}" \
            YARN_NETWORK_TIMEOUT=600000 \
            YARN_NETWORK_CONCURRENCY=4 \
            yarn install --frozen-lockfile --non-interactive --network-timeout 600000 --network-concurrency 4); then
            return 0
        fi
        if (( attempt < 2 )); then
            warn "yarn install failed (attempt ${attempt}/2); retrying in 10 seconds..."
            sleep 10
        fi
    done

    if grep -q 'https://registry\.yarnpkg\.com/' "${dir}/yarn.lock" 2>/dev/null; then
        warn "yarnpkg.com downloads failed; retrying with registry.npmjs.org fallback..."
        local lock_backup="${TMP_DIR}/yarn.lock.original"
        cp -a "${dir}/yarn.lock" "${lock_backup}" || return 1
        sed -i 's#https://registry\.yarnpkg\.com/#https://registry.npmjs.org/#g' "${dir}/yarn.lock"
        local fallback_status=1
        if (cd "${dir}" && \
            NODE_OPTIONS="${node_opts}" \
            YARN_NETWORK_TIMEOUT=600000 \
            YARN_NETWORK_CONCURRENCY=4 \
            yarn install --frozen-lockfile --non-interactive --network-timeout 600000 --network-concurrency 4); then
            fallback_status=0
            ok "Dependencies installed using the registry.npmjs.org fallback."
        fi
        cp -a "${lock_backup}" "${dir}/yarn.lock" 2>/dev/null || true
        rm -f "${lock_backup}" 2>/dev/null || true
        return "${fallback_status}"
    fi
    return 1
}

frontend_needs_build() {
    local prev="$1"
    local target="$2"
    local manifest="${INSTALL_DIR}/public/assets/manifest.json"
    if [[ ! -f "${manifest}" ]]; then
        return 0
    fi
    if [[ -n "$(find \
        "${INSTALL_DIR}/resources" \
        "${INSTALL_DIR}/package.json" \
        "${INSTALL_DIR}/yarn.lock" \
        "${INSTALL_DIR}/webpack.config.js" \
        "${INSTALL_DIR}/tailwind.config.js" \
        "${INSTALL_DIR}/postcss.config.js" \
        "${INSTALL_DIR}/babel.config.js" \
        "${INSTALL_DIR}/tsconfig.json" \
        -newer "${manifest}" -print -quit 2>/dev/null || true)" ]]; then
        # Frontend sources/dependencies are newer than the last build (for example
        # after an interrupted update); rebuild instead of keeping stale assets.
        return 0
    fi
    local changed
    changed="$(git_run diff --name-only "${prev}" "${target}" -- \
        package.json yarn.lock resources webpack.config.js tailwind.config.js \
        postcss.config.js babel.config.js tsconfig.json public/assets 2>/dev/null || true)"
    if [[ -n "${changed}" ]]; then
        return 0
    fi
    return 1
}

count_migrations() {
    local count
    count="$(cd "${INSTALL_DIR}" && "${PHP_BIN}" -r '
require "vendor/autoload.php";
$app = require "bootstrap/app.php";
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
echo Illuminate\Support\Facades\DB::table("migrations")->count();
' 2>/dev/null || true)"
    if [[ "${count}" =~ ^[0-9]+$ ]]; then
        printf '%s' "${count}"
    fi
}

sync_applied_migrations() {
    [[ "${MIGRATIONS_BEFORE:-}" =~ ^[0-9]+$ ]] || return 0
    local current
    current="$(count_migrations || true)"
    if [[ "${current}" =~ ^[0-9]+$ ]] && (( current > MIGRATIONS_BEFORE )); then
        MIGRATIONS_APPLIED=$(( current - MIGRATIONS_BEFORE ))
    fi
}

load_env_panel_url() {
    if [[ -z "${PANEL_URL}" ]]; then
        local app_url
        app_url="$(grep -E '^APP_URL=' "${INSTALL_DIR}/.env" 2>/dev/null | tail -n 1 | cut -d= -f2- || true)"
        app_url="${app_url%\"}"
        app_url="${app_url#\"}"
        app_url="${app_url%\'}"
        app_url="${app_url#\'}"
        PANEL_URL="${app_url%/}"
    fi
    [[ -n "${PANEL_URL}" ]] || return 1
    PANEL_URL="${PANEL_URL%/}"
    local scheme hostport host port
    scheme="${PANEL_URL%%://*}"
    hostport="${PANEL_URL#*://}"
    hostport="${hostport%%/*}"
    if [[ "${hostport}" =~ ^\[([^]]+)\]:([0-9]+)$ ]]; then
        host="${BASH_REMATCH[1]}"
        port="${BASH_REMATCH[2]}"
    elif [[ "${hostport}" =~ ^([^:]+):([0-9]+)$ ]]; then
        host="${BASH_REMATCH[1]}"
        port="${BASH_REMATCH[2]}"
    else
        host="${hostport}"
        if [[ "${scheme}" == "https" ]]; then port="443"; else port="80"; fi
    fi
    if [[ -z "${PANEL_DOMAIN}" ]]; then
        PANEL_DOMAIN="${host}"
    fi
    PANEL_DOMAIN="${PANEL_DOMAIN,,}"
    HEALTH_PORT="${port}"
    HEALTH_SCHEME="${scheme}"
    HEALTH_URL="${PANEL_URL}/"
}

health_check() {
    local tries="${1:-15}"
    local i code=""
    load_env_panel_url || return 1
    local curl_args=(-k -sS -o /dev/null -w '%{http_code}' --max-time 10)
    if [[ ! "${PANEL_DOMAIN}" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        curl_args+=(--resolve "${PANEL_DOMAIN}:${HEALTH_PORT}:127.0.0.1")
    fi
    for ((i = 1; i <= tries; i++)); do
        code="$(curl "${curl_args[@]}" "${HEALTH_URL}" 2>/dev/null || true)"
        if [[ "${code}" =~ ^(2|3)[0-9][0-9]$ ]]; then
            HEALTH_LAST_CODE="${code}"
            return 0
        fi
        sleep 2
    done
    HEALTH_LAST_CODE="${code:-none}"
    return 1
}

restart_services() {
    local failed=0
    if systemctl cat "${PHP_FPM_SERVICE}" >/dev/null 2>&1; then
        if ! systemctl restart "${PHP_FPM_SERVICE}"; then
            error "Failed to restart ${PHP_FPM_SERVICE}."
            failed=1
        fi
    else
        warn "Service ${PHP_FPM_SERVICE} was not found; skipping PHP-FPM restart."
    fi
    if systemctl cat "${NGINX_SERVICE}" >/dev/null 2>&1; then
        if ! systemctl reload "${NGINX_SERVICE}" 2>/dev/null; then
            if ! systemctl restart "${NGINX_SERVICE}"; then
                error "Failed to reload/restart ${NGINX_SERVICE}."
                failed=1
            fi
        fi
    else
        warn "Service ${NGINX_SERVICE} was not found; skipping Nginx reload."
    fi
    if systemctl cat "${QUEUE_SERVICE}" >/dev/null 2>&1; then
        if ! systemctl restart "${QUEUE_SERVICE}"; then
            error "Failed to restart ${QUEUE_SERVICE}."
            failed=1
        fi
    else
        warn "Service ${QUEUE_SERVICE} was not found; restart your queue worker manually."
    fi
    return "${failed}"
}

check_queue_active() {
    sleep 2
    if systemctl cat "${QUEUE_SERVICE}" >/dev/null 2>&1; then
        if ! systemctl is-active --quiet "${QUEUE_SERVICE}"; then
            error "Queue worker ${QUEUE_SERVICE} is not active."
            journalctl -u "${QUEUE_SERVICE}" -n 25 --no-pager >&2 || true
            return 1
        fi
    fi
    return 0
}

rollback_and_die() {
    local reason="$1"
    trap - ERR
    set +e
    error "${reason}"
    if [[ "${UPDATE_ACTIVE}" != "true" ]]; then
        if [[ "${MAINTENANCE_ON}" == "true" ]]; then
            run_as_web "${PHP_BIN}" "${INSTALL_DIR}/artisan" up --no-interaction >/dev/null 2>&1 || true
            MAINTENANCE_ON="false"
        fi
        exit 1
    fi
    warn "Update failed. Rolling back to the previous panel version..."

    # Also catch migrations that completed before a later step (for example seeding) failed.
    sync_applied_migrations
    if [[ "${MIGRATIONS_APPLIED:-0}" =~ ^[0-9]+$ ]] && (( MIGRATIONS_APPLIED > 0 )); then
        info "Rolling back ${MIGRATIONS_APPLIED} database migration(s)..."
        if ! (cd "${INSTALL_DIR}" && "${PHP_BIN}" "${INSTALL_DIR}/artisan" migrate:rollback --force --step="${MIGRATIONS_APPLIED}" --no-interaction); then
            warn "Automatic migration rollback failed; restore your database backup if needed."
        fi
    fi

    if [[ -n "${PREV_COMMIT}" ]]; then
        if [[ -n "${PREV_BRANCH}" ]]; then
            git_run checkout -f -B "${PREV_BRANCH}" "${PREV_COMMIT}"
        else
            git_run checkout -f --detach "${PREV_COMMIT}"
        fi
        if [[ $? -eq 0 ]]; then
            ok "Code restored to ${PREV_BRANCH:-detached}@${PREV_COMMIT:0:12}."
        else
            error "Git rollback failed; restore commit ${PREV_COMMIT} manually."
        fi
    fi

    if [[ -n "${BACKUP_ENV}" && -f "${BACKUP_ENV}" ]]; then
        cp -a "${BACKUP_ENV}" "${INSTALL_DIR}/.env"
    fi
    if [[ -n "${BACKUP_DEPLOYMENT}" && -d "${BACKUP_DEPLOYMENT}" ]]; then
        rm -rf "${INSTALL_DIR}/deployment"
        cp -a "${BACKUP_DEPLOYMENT}" "${INSTALL_DIR}/deployment"
    fi
    if [[ -n "${BACKUP_ASSETS}" && -d "${BACKUP_ASSETS}" ]]; then
        rm -rf "${INSTALL_DIR}/public/assets"
        cp -a "${BACKUP_ASSETS}" "${INSTALL_DIR}/public/assets"
    fi

    if [[ -x "${COMPOSER_BIN}" ]]; then
        info "Reinstalling dependencies for the previous release..."
        if ! (cd "${INSTALL_DIR}" && COMPOSER_ALLOW_SUPERUSER=1 PHP_BINARY="${PHP_BIN}" \
            "${PHP_BIN}" -d memory_limit=-1 "${COMPOSER_BIN}" install \
            --no-dev --prefer-dist --no-interaction --no-progress --optimize-autoloader); then
            warn "Composer rollback failed; run composer install manually."
        fi
    fi

    fix_permissions
    run_as_web "${PHP_BIN}" "${INSTALL_DIR}/artisan" optimize:clear --no-interaction >/dev/null 2>&1
    run_as_web "${PHP_BIN}" "${INSTALL_DIR}/artisan" up --no-interaction >/dev/null 2>&1
    MAINTENANCE_ON="false"
    restart_services || warn "Some services failed to restart during rollback."
    sleep 2
    if health_check 10; then
        ok "Rollback complete; the previous panel version is responding (HTTP ${HEALTH_LAST_CODE})."
    else
        warn "Code was rolled back but the health check still fails (status: ${HEALTH_LAST_CODE:-none}). Check ${INSTALL_DIR}/storage/logs/laravel.log and /var/log/nginx/pterodactyl.app-error.log."
    fi
    exit 1
}

on_error() {
    local rc=$?
    local line="$1"
    trap - ERR
    set +e
    if [[ "${UPDATE_ACTIVE}" == "true" ]]; then
        rollback_and_die "Unexpected failure during update (line ${line}, exit ${rc})."
    fi
    error "Updater failed before changing the panel (line ${line}, exit ${rc})."
    exit "${rc}"
}
trap 'on_error $LINENO' ERR

# =============================================================================
# Fetch update and confirm
# =============================================================================
prepare_tmp_dir
prepare_askpass

step "Fetching ${GIT_BRANCH} from ${GIT_REPO_URL}"
if git_run remote get-url origin >/dev/null 2>&1; then
    if ! git_run remote set-url origin "${GIT_REPO_URL}"; then
        die "Failed to update the origin remote URL."
    fi
else
    if ! git_run remote add origin "${GIT_REPO_URL}"; then
        die "Failed to add the origin remote."
    fi
fi

if ! git_remote fetch --no-tags origin "+refs/heads/${GIT_BRANCH}:refs/remotes/origin/${GIT_BRANCH}"; then
    die "git fetch failed. Check the repository URL, branch, username/token, and network access."
fi

TARGET_COMMIT="$(git_run rev-parse "refs/remotes/origin/${GIT_BRANCH}^{commit}" 2>/dev/null || true)"
if [[ -z "${TARGET_COMMIT}" ]]; then
    die "Could not resolve origin/${GIT_BRANCH} after fetching."
fi
PREV_COMMIT="$(git_run rev-parse HEAD)"
PREV_BRANCH="$(git_run symbolic-ref --quiet --short HEAD 2>/dev/null || true)"

printf 'Previous commit: %s\n' "${PREV_COMMIT:0:12}"
printf 'Target commit:   %s (%s)\n' "${TARGET_COMMIT:0:12}" "${GIT_BRANCH}"

if [[ "${PREV_COMMIT}" == "${TARGET_COMMIT}" ]]; then
    info "The panel is already at ${GIT_BRANCH}@${TARGET_COMMIT:0:12}."
    if ! confirm "Run update maintenance steps anyway (dependencies, migrations, caches, restart)?" "n"; then
        ok "Nothing to update."
        exit 0
    fi
else
    printf '\nCommits to apply:\n'
    git_run log --oneline --no-decorate -n 15 "${PREV_COMMIT}..${TARGET_COMMIT}" || true
    printf '\n'
    if ! confirm "Apply this update now?" "y"; then
        info "Update cancelled."
        exit 0
    fi
fi

if ! grep -qE '^(GOOGLE|GITHUB|DISCORD)_CLIENT_ID=.+' "${INSTALL_DIR}/.env" 2>/dev/null; then
    step "Configuring social sign-in"
    info "Panel login uses social providers only, and no provider credentials were found in .env."
    info "After updating, sign in as an administrator with the provider account whose verified email matches your admin account."
    if confirm "Configure a social sign-in provider now? (Press n only if providers are already configured in the database)" "y"; then
        if [[ -z "${PANEL_URL}" ]]; then
            load_env_panel_url >/dev/null 2>&1 || true
        fi
        configure_social_provider
    else
        warn "Skipping social provider setup. Make sure at least one provider is configured before signing in."
    fi
fi

LOCAL_CHANGES="$(git_run status --porcelain --untracked-files=no 2>/dev/null | grep -vE '^.. composer\.lock$' || true)"
if [[ -n "${LOCAL_CHANGES}" ]]; then
    warn "Local modifications to tracked files were detected:"
    printf '%s\n' "${LOCAL_CHANGES}" >&2
    if ! confirm "Discard these local changes and continue?" "n"; then
        info "Update cancelled."
        exit 0
    fi
fi

# =============================================================================
# Backups and maintenance mode
# =============================================================================
BACKUP_ENV="${TMP_DIR}/env.backup"
cp -a "${INSTALL_DIR}/.env" "${BACKUP_ENV}"
if [[ -d "${INSTALL_DIR}/deployment" ]]; then
    BACKUP_DEPLOYMENT="${TMP_DIR}/deployment.backup"
    cp -a "${INSTALL_DIR}/deployment" "${BACKUP_DEPLOYMENT}"
fi
if [[ -d "${INSTALL_DIR}/public/assets" ]]; then
    BACKUP_ASSETS="${TMP_DIR}/assets.backup"
    cp -a "${INSTALL_DIR}/public/assets" "${BACKUP_ASSETS}"
fi

MIGRATIONS_BEFORE="$(count_migrations || true)"
MIGRATIONS_APPLIED=0
UPDATE_ACTIVE="true"

step "Enabling maintenance mode"
if ! run_as_web "${PHP_BIN}" "${INSTALL_DIR}/artisan" down --retry=60 --no-interaction; then
    UPDATE_ACTIVE="false"
    die "Could not enable maintenance mode; no files were changed."
fi
MAINTENANCE_ON="true"

# =============================================================================
# Checkout target commit
# =============================================================================
step "Updating code to ${GIT_BRANCH}@${TARGET_COMMIT:0:12}"
if ! git_run checkout -f -B "${GIT_BRANCH}" "${TARGET_COMMIT}"; then
    rollback_and_die "Failed to check out ${GIT_BRANCH}@${TARGET_COMMIT:0:12}."
fi
git_run branch --set-upstream-to="origin/${GIT_BRANCH}" "${GIT_BRANCH}" >/dev/null 2>&1 || true
if [[ ! -f "${INSTALL_DIR}/.env" ]]; then
    cp -a "${BACKUP_ENV}" "${INSTALL_DIR}/.env"
fi
if [[ ! -f "${INSTALL_DIR}/artisan" || ! -f "${INSTALL_DIR}/composer.json" ]]; then
    rollback_and_die "Updated branch is missing artisan or composer.json."
fi
ok "Code updated to $(git_run log -1 --oneline)."

normalize_branding_env APP_NAME "Krypton Hosting"
normalize_branding_env MAIL_FROM_NAME "Krypton Hosting"
chmod 0600 "${INSTALL_DIR}/.env" 2>/dev/null || true

if [[ "${SOCIAL_PROVIDER_CONFIGURED}" == "true" ]]; then
    set_env_value GOOGLE_ENABLED "${GOOGLE_ENABLED}"
    set_env_value GOOGLE_CLIENT_ID "${GOOGLE_CLIENT_ID}"
    set_env_value GOOGLE_CLIENT_SECRET "${GOOGLE_CLIENT_SECRET}"
    set_env_value GITHUB_ENABLED "${GITHUB_ENABLED}"
    set_env_value GITHUB_CLIENT_ID "${GITHUB_CLIENT_ID}"
    set_env_value GITHUB_CLIENT_SECRET "${GITHUB_CLIENT_SECRET}"
    set_env_value DISCORD_ENABLED "${DISCORD_ENABLED}"
    set_env_value DISCORD_CLIENT_ID "${DISCORD_CLIENT_ID}"
    set_env_value DISCORD_CLIENT_SECRET "${DISCORD_CLIENT_SECRET}"
    chmod 0600 "${INSTALL_DIR}/.env" 2>/dev/null || true
    ok "Social sign-in configuration saved to .env."
fi

# =============================================================================
# PHP dependencies
# =============================================================================
step "Installing PHP dependencies"
if ! ensure_composer; then
    rollback_and_die "Composer is not available and could not be downloaded."
fi
if ! ensure_composer_lock_dependencies; then
    rollback_and_die "Composer could not update composer.lock for the social authentication package."
fi
if ! (cd "${INSTALL_DIR}" && COMPOSER_ALLOW_SUPERUSER=1 PHP_BINARY="${PHP_BIN}" \
    "${PHP_BIN}" -d memory_limit=-1 "${COMPOSER_BIN}" install \
    --no-dev --prefer-dist --no-interaction --no-progress --optimize-autoloader); then
    rollback_and_die "Composer install failed."
fi
ok "PHP dependencies installed."

# =============================================================================
# Frontend assets
# =============================================================================
if frontend_needs_build "${PREV_COMMIT}" "${TARGET_COMMIT}"; then
    step "Building frontend assets (this can take a few minutes)"
    if ! ensure_node_yarn; then
        rollback_and_die "Node.js/Yarn setup failed."
    fi
    if ! yarn_install_dependencies "${INSTALL_DIR}"; then
        rollback_and_die "yarn install failed. Check outbound network access to registry.yarnpkg.com and registry.npmjs.org, then run the updater again."
    fi
    if ! (cd "${INSTALL_DIR}" && yarn run build:production); then
        rollback_and_die "Frontend asset build failed."
    fi
    if [[ ! -f "${INSTALL_DIR}/public/assets/manifest.json" ]]; then
        rollback_and_die "Frontend build finished but public/assets/manifest.json is missing."
    fi
    ok "Frontend assets rebuilt."
else
    info "No frontend source/dependency changes detected; keeping existing compiled assets."
fi

# =============================================================================
# Database migrations and seeds
# =============================================================================
step "Running database migrations and seeds"
if ! (cd "${INSTALL_DIR}" && "${PHP_BIN}" "${INSTALL_DIR}/artisan" migrate --force --seed --no-interaction); then
    rollback_and_die "Database migration or seeding failed."
fi
MIGRATIONS_AFTER="$(count_migrations || true)"
if [[ "${MIGRATIONS_BEFORE}" =~ ^[0-9]+$ && "${MIGRATIONS_AFTER}" =~ ^[0-9]+$ ]] && (( MIGRATIONS_AFTER > MIGRATIONS_BEFORE )); then
    MIGRATIONS_APPLIED=$((MIGRATIONS_AFTER - MIGRATIONS_BEFORE))
    info "${MIGRATIONS_APPLIED} new migration(s) applied."
fi
ok "Database is up to date."

# =============================================================================
# Permissions, caches, maintenance mode and services
# =============================================================================
step "Fixing permissions and refreshing caches"
if ! fix_permissions; then
    rollback_and_die "Failed to set file permissions."
fi
if ! run_as_web "${PHP_BIN}" "${INSTALL_DIR}/artisan" optimize:clear --no-interaction; then
    rollback_and_die "Failed to clear application caches."
fi
run_as_web "${PHP_BIN}" "${INSTALL_DIR}/artisan" queue:restart --no-interaction >/dev/null 2>&1 || true
ok "Permissions and caches refreshed."

step "Leaving maintenance mode and restarting services"
if ! run_as_web "${PHP_BIN}" "${INSTALL_DIR}/artisan" up --no-interaction; then
    rollback_and_die "Failed to leave maintenance mode."
fi
MAINTENANCE_ON="false"

if ! restart_services; then
    rollback_and_die "One or more services failed to restart."
fi
if ! check_queue_active; then
    rollback_and_die "Queue worker did not stay active after restart."
fi
ok "PHP-FPM, Nginx, and the queue worker restarted."

# =============================================================================
# Health check
# =============================================================================
step "Checking panel health"
if ! health_check 15; then
    rollback_and_die "Health check failed for ${PANEL_URL}/ (last HTTP status: ${HEALTH_LAST_CODE:-none})."
fi
ok "Panel responded with HTTP ${HEALTH_LAST_CODE} at ${PANEL_URL}/."

UPDATE_ACTIVE="false"
printf '\n%s============================================================%s\n' "${C_GREEN}" "${C_RESET}"
printf '%s Krypton Hosting panel updated successfully%s\n' "${C_GREEN}" "${C_RESET}"
printf '%s============================================================%s\n' "${C_GREEN}" "${C_RESET}"
cat <<EOF
  Repository:     ${GIT_REPO_URL}
  Branch:         ${GIT_BRANCH}
  Previous:       ${PREV_COMMIT:0:12}
  Current:        ${TARGET_COMMIT:0:12}
  Install path:   ${INSTALL_DIR}
  Panel URL:      ${PANEL_URL}
  Health check:   HTTP ${HEALTH_LAST_CODE}
  GitHub token:   used for this run only (not saved)

  Defaults for next time are stored in ${UPDATER_CONF}.
EOF
