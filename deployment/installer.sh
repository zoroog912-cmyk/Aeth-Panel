#!/usr/bin/env bash
# =============================================================================
# Krypton Hosting Panel Installer (Pterodactyl v1, Ubuntu 22.04/24.04, Debian 12+)
#
# Interactive installer that asks for everything needed to deploy the panel:
#   - Panel URL and HTTPS (Let's Encrypt, existing certificate, self-signed)
#   - MySQL/MariaDB database (install locally or use an existing server)
#   - Redis and cache/session/queue drivers
#   - Admin account, timezone, telemetry and settings editor
#   - SMTP email configuration
#
# It installs PHP 8.3, Composer, Node.js 22 + Yarn, Nginx, MariaDB and Redis
# when needed, builds the frontend assets, configures Nginx, PHP-FPM, the
# systemd queue worker and cron, then verifies the panel responds.
#
# Usage:
#   sudo bash deployment/installer.sh
#
# For updates after installation:
#   sudo bash deployment/updater.sh
# =============================================================================

set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
CONFIG_DIR="/etc/pterodactyl"
DEPLOYMENT_CONF="${CONFIG_DIR}/deployment.conf"
UPDATER_CONF="${CONFIG_DIR}/updater.conf"

PHP_VERSION="8.3"
PHP_BIN="/usr/bin/php${PHP_VERSION}"
PHP_FPM_SOCK="/run/php/php${PHP_VERSION}-fpm.sock"
PHP_FPM_SERVICE="php${PHP_VERSION}-fpm"
WEB_USER="www-data"
WEB_GROUP="www-data"
QUEUE_SERVICE="pterodactyl-queue.service"
MYSQL_SERVICE=""
REDIS_SERVICE=""
OS_ID=""
OS_CODENAME=""
OS_VERSION_ID=""
CURRENT_STEP="initialization"

INSTALL_DIR="/var/www/pterodactyl"
PANEL_SCHEME=""
PANEL_DOMAIN=""
PANEL_URL=""
HTTPS_ENABLED="false"
HTTPS_MODE="none"
LE_EMAIL=""
SSL_CERT_PATH=""
SSL_KEY_PATH=""

DB_MODE="local"
DB_HOST="127.0.0.1"
DB_PORT="3306"
DB_DATABASE="panel"
DB_USERNAME="pterodactyl"
DB_PASSWORD=""
DB_PASSWORD_GENERATED="false"

CACHE_DRIVER="redis"
SESSION_DRIVER="redis"
QUEUE_DRIVER="redis"
REDIS_USED="true"
REDIS_MODE="local"
REDIS_HOST="127.0.0.1"
REDIS_PORT="6379"
REDIS_PASSWORD=""

APP_TIMEZONE="UTC"
SERVICE_AUTHOR_EMAIL=""
ADMIN_EMAIL=""
ADMIN_USERNAME="admin"
ADMIN_FIRST="Admin"
ADMIN_LAST="User"

SOCIAL_PROVIDER_CONFIGURED="false"
SOCIAL_PROVIDER_SUMMARY=""
GOOGLE_ENABLED="false"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_ENABLED="false"
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
DISCORD_ENABLED="false"
DISCORD_CLIENT_ID=""
DISCORD_CLIENT_SECRET=""

SMTP_ENABLED="true"
MAIL_HOST=""
MAIL_PORT="587"
MAIL_USERNAME=""
MAIL_PASSWORD=""
MAIL_ENCRYPTION="tls"
MAIL_FROM_ADDRESS=""
MAIL_FROM_NAME="Krypton Hosting"

SETTINGS_UI_ENABLED="true"
TELEMETRY_ENABLED="false"
CONFIGURE_UFW="true"
LISTEN_80_V6=""
LISTEN_443_V6=""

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
Krypton Hosting Panel Installer (Pterodactyl v1)

Usage:
  sudo bash deployment/installer.sh
  sudo bash deployment/installer.sh --help

The installer is interactive and asks for the panel URL, HTTPS method,
database, Redis, admin user, SMTP and other required settings before making
any changes to the server.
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
    die "Run this installer as root: sudo bash deployment/installer.sh"
fi

on_error() {
    local exit_code=$?
    local line=$1
    trap - ERR
    set +e
    error "Installation failed during: ${CURRENT_STEP} (line ${line}, exit ${exit_code})."
    error "Review the error above and fix the cause before retrying."
    if [[ "${INSTALL_DIR}" == "/var/www" ]]; then
        error "If a partial installation was left in /var/www, remove the leftover panel files (not /var/www itself),"
        error "the generated .env, and the database/user created for it before running the installer again."
    else
        error "If a partial installation was left behind in ${INSTALL_DIR}, remove it (and the database/user created for it)"
        error "before running the installer again."
    fi
    exit "${exit_code}"
}
trap 'on_error $LINENO' ERR

if [[ -r /etc/os-release ]]; then
    # shellcheck disable=SC1091
    . /etc/os-release
    OS_ID="${ID:-}"
    OS_CODENAME="${VERSION_CODENAME:-}"
    OS_VERSION_ID="${VERSION_ID:-}"
fi

if ! command -v apt-get >/dev/null 2>&1; then
    die "This installer supports Debian/Ubuntu (apt-get) systems only."
fi

case "${OS_ID}:${OS_VERSION_ID}" in
    ubuntu:22.04|ubuntu:24.04|debian:12|debian:13)
        ;;
    *)
        warn "Untested OS ${OS_ID:-unknown} ${OS_VERSION_ID:-unknown}; continuing because apt-get is available."
        ;;
esac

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

valid_email() {
    [[ "$1" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]]
}

valid_port() {
    [[ "$1" =~ ^[0-9]{1,5}$ ]] && (( 10#$1 >= 1 && 10#$1 <= 65535 ))
}

is_ipv4() {
    [[ "$1" =~ ^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$ ]] || return 1
    local IFS=. a b c d
    read -r a b c d <<< "$1"
    (( 10#$a <= 255 && 10#$b <= 255 && 10#$c <= 255 && 10#$d <= 255 ))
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
    SOCIAL_PROVIDER_SUMMARY="${label} (${redirect_uri})"
    ok "Configured ${label} social sign-in. More providers can be added in Admin -> Settings -> Auth."
}

sql_escape() {
    local s="$1"
    s="${s//\\/\\\\}"
    s="${s//\'/\'\'}"
    printf '%s' "${s}"
}

# =============================================================================
# Collect configuration
# =============================================================================
CURRENT_STEP="collecting configuration"
printf '\n%sKrypton Hosting Panel Installer (Pterodactyl v1)%s\n' "${C_BLUE}" "${C_RESET}"
printf 'Answer the prompts below. Press Enter to accept the value shown in brackets.\n'

step "Panel URL and HTTPS"
while true; do
    prompt_value PANEL_URL_INPUT "Panel URL (e.g. https://panel.example.com)" "https://panel.example.com"
    PANEL_URL_INPUT="${PANEL_URL_INPUT%/}"
    if [[ "${PANEL_URL_INPUT}" =~ ^(https?)://([A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?)$ ]]; then
        PANEL_SCHEME="${BASH_REMATCH[1]}"
        PANEL_DOMAIN="${BASH_REMATCH[2]}"
        break
    fi
    warn "Enter a root URL like https://panel.example.com (no path, query or port)."
done
PANEL_DOMAIN="${PANEL_DOMAIN,,}"

if [[ "${PANEL_SCHEME}" == "https" ]]; then
    HTTPS_DEFAULT="y"
else
    HTTPS_DEFAULT="n"
fi
if confirm "Configure HTTPS (SSL) for this panel?" "${HTTPS_DEFAULT}"; then
    HTTPS_ENABLED="true"
    PANEL_SCHEME="https"
else
    HTTPS_ENABLED="false"
    PANEL_SCHEME="http"
fi
PANEL_URL="${PANEL_SCHEME}://${PANEL_DOMAIN}"

if [[ "${HTTPS_ENABLED}" == "true" ]]; then
    while true; do
        prompt_value HTTPS_MODE "HTTPS certificate method [letsencrypt/existing/selfsigned]" "letsencrypt"
        HTTPS_MODE="${HTTPS_MODE,,}"
        case "${HTTPS_MODE}" in
            letsencrypt)
                if [[ "${PANEL_DOMAIN}" == "localhost" || "${PANEL_DOMAIN}" != *.* ]] || is_ipv4 "${PANEL_DOMAIN}"; then
                    warn "Let's Encrypt requires a public domain name (not localhost or an IP address)."
                    continue
                fi
                while true; do
                    prompt_value LE_EMAIL "Let's Encrypt email address" "admin@${PANEL_DOMAIN}"
                    if valid_email "${LE_EMAIL}"; then
                        break
                    fi
                    warn "Enter a valid email address."
                done
                info "Make sure DNS for ${PANEL_DOMAIN} points to this server and ports 80/443 are open."
                break
                ;;
            existing)
                while true; do
                    prompt_value SSL_CERT_PATH "Path to existing SSL certificate (fullchain PEM)" ""
                    if [[ "${SSL_CERT_PATH}" =~ ^/[A-Za-z0-9._+@/-]+$ && -f "${SSL_CERT_PATH}" && -r "${SSL_CERT_PATH}" ]]; then
                        break
                    fi
                    warn "Enter an absolute path (no spaces) to a readable certificate file."
                done
                while true; do
                    prompt_value SSL_KEY_PATH "Path to existing SSL private key (PEM)" ""
                    if [[ "${SSL_KEY_PATH}" =~ ^/[A-Za-z0-9._+@/-]+$ && -f "${SSL_KEY_PATH}" && -r "${SSL_KEY_PATH}" ]]; then
                        break
                    fi
                    warn "Enter an absolute path (no spaces) to a readable private key file."
                done
                break
                ;;
            selfsigned)
                info "A self-signed certificate will be generated (browsers will show a warning)."
                break
                ;;
            *)
                warn "Choose letsencrypt, existing, or selfsigned."
                ;;
        esac
    done
fi

step "Installation directory and database"
DEFAULT_INSTALL_DIR="/var/www/pterodactyl"
if [[ "${SOURCE_DIR}" == "/var/www" ]]; then
    # Panel files were uploaded directly into /var/www: install in place instead of creating /var/www/pterodactyl.
    DEFAULT_INSTALL_DIR="/var/www"
fi
while true; do
    prompt_value INSTALL_DIR "Installation directory" "${DEFAULT_INSTALL_DIR}"
    INSTALL_DIR="${INSTALL_DIR%/}"
    if [[ "${INSTALL_DIR}" =~ ^/[A-Za-z0-9._/-]+$ && "${INSTALL_DIR}" != "/" && "${INSTALL_DIR}" != *".."* ]]; then
        break
    fi
    warn "Enter an absolute path without spaces (for example /var/www/pterodactyl or /var/www)."
done

if [[ ! -f "${SOURCE_DIR}/artisan" || ! -f "${SOURCE_DIR}/composer.json" ]]; then
    die "Run the installer from the Pterodactyl repository: sudo bash deployment/installer.sh"
fi
if [[ "${INSTALL_DIR}" == "${SOURCE_DIR}/"* ]]; then
    die "The installation directory cannot be inside the source checkout (${SOURCE_DIR})."
fi
if [[ "${INSTALL_DIR}" != "${SOURCE_DIR}" ]]; then
    if [[ -e "${INSTALL_DIR}" && -n "$(ls -A "${INSTALL_DIR}" 2>/dev/null)" ]]; then
        die "Installation directory ${INSTALL_DIR} already exists and is not empty. Choose a new directory or remove it first."
    fi
fi
if [[ -e "${INSTALL_DIR}/.env" ]]; then
    die "An existing .env was found in ${INSTALL_DIR}. Use deployment/updater.sh to update an existing panel."
fi

while true; do
    prompt_value DB_MODE "Database setup [local/remote]" "local"
    DB_MODE="${DB_MODE,,}"
    case "${DB_MODE}" in
        local|remote) break ;;
        *) warn "Choose local or remote." ;;
    esac
done

if [[ "${DB_MODE}" == "local" ]]; then
    DB_HOST="127.0.0.1"
else
    while true; do
        prompt_value DB_HOST "Database host" "127.0.0.1"
        if [[ -n "${DB_HOST}" && ! "${DB_HOST}" =~ [[:space:]] ]]; then
            break
        fi
        warn "Enter a valid database hostname or IP address."
    done
fi
while true; do
    prompt_value DB_PORT "Database port" "3306"
    if valid_port "${DB_PORT}"; then
        break
    fi
    warn "Enter a port between 1 and 65535."
done
while true; do
    prompt_value DB_DATABASE "Database name" "panel"
    if [[ "${DB_DATABASE}" =~ ^[A-Za-z0-9_]{1,64}$ ]]; then
        break
    fi
    warn "Use letters, numbers, and underscores only (max 64 characters)."
done
while true; do
    prompt_value DB_USERNAME "Database username" "pterodactyl"
    if [[ "${DB_USERNAME}" =~ ^[A-Za-z0-9_]{1,32}$ && "${DB_USERNAME}" != "root" ]]; then
        break
    fi
    warn "Use letters, numbers, and underscores only (max 32 characters, not root)."
done
while true; do
    prompt_secret DB_PASSWORD "Database password (leave blank to generate a secure one)"
    if [[ -z "${DB_PASSWORD}" ]]; then
        DB_PASSWORD="$(openssl rand -hex 16)"
        DB_PASSWORD_GENERATED="true"
        break
    fi
    if [[ ${#DB_PASSWORD} -lt 8 ]]; then
        warn "Use at least 8 characters, or leave blank to generate a password."
        continue
    fi
    DB_PASSWORD_GENERATED="false"
    break
done

step "Cache, session, queues and Redis"
while true; do
    prompt_value CACHE_DRIVER "Cache driver [redis/file]" "redis"
    CACHE_DRIVER="${CACHE_DRIVER,,}"
    case "${CACHE_DRIVER}" in redis|file) break ;; *) warn "Choose redis or file." ;; esac
done
while true; do
    prompt_value SESSION_DRIVER "Session driver [redis/database/file/cookie]" "redis"
    SESSION_DRIVER="${SESSION_DRIVER,,}"
    case "${SESSION_DRIVER}" in redis|database|file|cookie) break ;; *) warn "Choose redis, database, file, or cookie." ;; esac
done
while true; do
    prompt_value QUEUE_DRIVER "Queue driver [redis/database]" "redis"
    QUEUE_DRIVER="${QUEUE_DRIVER,,}"
    case "${QUEUE_DRIVER}" in redis|database) break ;; *) warn "Choose redis or database." ;; esac
done

REDIS_USED="false"
if [[ "${CACHE_DRIVER}" == "redis" || "${SESSION_DRIVER}" == "redis" || "${QUEUE_DRIVER}" == "redis" ]]; then
    REDIS_USED="true"
fi

if [[ "${REDIS_USED}" == "true" ]]; then
    while true; do
        prompt_value REDIS_MODE "Redis setup [local/remote]" "local"
        REDIS_MODE="${REDIS_MODE,,}"
        case "${REDIS_MODE}" in local|remote) break ;; *) warn "Choose local or remote." ;; esac
    done
    if [[ "${REDIS_MODE}" == "local" ]]; then
        REDIS_HOST="127.0.0.1"
    else
        while true; do
            prompt_value REDIS_HOST "Redis host" "127.0.0.1"
            if [[ -n "${REDIS_HOST}" && ! "${REDIS_HOST}" =~ [[:space:]] ]]; then
                break
            fi
            warn "Enter a valid Redis hostname or IP address."
        done
    fi
    while true; do
        prompt_value REDIS_PORT "Redis port" "6379"
        if valid_port "${REDIS_PORT}"; then
            break
        fi
        warn "Enter a port between 1 and 65535."
    done
    while true; do
        prompt_secret REDIS_PASSWORD "Redis password (leave blank for none)"
        if [[ -z "${REDIS_PASSWORD}" || "${REDIS_PASSWORD}" =~ ^[A-Za-z0-9._@-]+$ ]]; then
            break
        fi
        warn "Use letters, numbers, dots, underscores, hyphens, and @ only (or leave blank)."
    done
else
    REDIS_MODE="remote"
    REDIS_HOST="127.0.0.1"
    REDIS_PORT="6379"
    REDIS_PASSWORD=""
fi

step "Application, admin account and email"
while true; do
    prompt_value APP_TIMEZONE "Application timezone" "UTC"
    if [[ "${APP_TIMEZONE}" =~ ^[A-Za-z0-9_+-]+(/[A-Za-z0-9_+-]+)*$ ]] && { [[ "${APP_TIMEZONE}" == "UTC" ]] || [[ -f "/usr/share/zoneinfo/${APP_TIMEZONE}" ]]; }; then
        break
    fi
    warn "Unknown timezone. Use a PHP timezone such as UTC, Europe/London, or America/New_York."
done

while true; do
    prompt_value ADMIN_EMAIL "Admin email address" "zoroog912@gmail.com"
    if valid_email "${ADMIN_EMAIL}"; then
        break
    fi
    warn "Enter a valid email address."
done
while true; do
    prompt_value ADMIN_USERNAME "Admin username" "admin"
    ADMIN_USERNAME="${ADMIN_USERNAME,,}"
    if [[ "${ADMIN_USERNAME}" =~ ^[a-z0-9]([a-z0-9_.-]+)[a-z0-9]$ ]]; then
        break
    fi
    warn "Username must start/end with a letter or number and use only letters, numbers, dots, underscores, dashes."
done
while true; do
    prompt_value ADMIN_FIRST "Admin first name" "Admin"
    if [[ -n "${ADMIN_FIRST}" && ${#ADMIN_FIRST} -le 191 ]]; then
        break
    fi
    warn "Enter a first name (max 191 characters)."
done
while true; do
    prompt_value ADMIN_LAST "Admin last name" "User"
    if [[ -n "${ADMIN_LAST}" && ${#ADMIN_LAST} -le 191 ]]; then
        break
    fi
    warn "Enter a last name (max 191 characters)."
done
while true; do
    prompt_value SERVICE_AUTHOR_EMAIL "Egg/service author email" "${ADMIN_EMAIL}"
    if valid_email "${SERVICE_AUTHOR_EMAIL}"; then
        break
    fi
    warn "Enter a valid email address."
done

info "Panel login uses social providers only. Configure at least one provider now."
info "Use a provider account whose verified email matches the admin email (${ADMIN_EMAIL}) to sign in as administrator."
configure_social_provider

if confirm "Configure SMTP email sending now?" "y"; then
    SMTP_ENABLED="true"
    while true; do
        prompt_value MAIL_HOST "SMTP host" ""
        if [[ -n "${MAIL_HOST}" && ! "${MAIL_HOST}" =~ [[:space:]] ]]; then
            break
        fi
        warn "Enter the SMTP server hostname."
    done
    while true; do
        prompt_value MAIL_PORT "SMTP port" "587"
        if valid_port "${MAIL_PORT}"; then
            break
        fi
        warn "Enter a port between 1 and 65535."
    done
    while true; do
        prompt_value MAIL_ENCRYPTION "SMTP encryption [tls/ssl/none]" "tls"
        MAIL_ENCRYPTION="${MAIL_ENCRYPTION,,}"
        case "${MAIL_ENCRYPTION}" in tls|ssl|none) break ;; *) warn "Choose tls, ssl, or none." ;; esac
    done
    if [[ "${MAIL_ENCRYPTION}" == "ssl" && "${MAIL_PORT}" != "465" ]]; then
        warn "Laravel only enables implicit SSL/TLS automatically on port 465; use port 465 for SSL, or TLS/STARTTLS on port 587."
    fi
    prompt_value MAIL_USERNAME "SMTP username (leave blank if none)" ""
    prompt_secret MAIL_PASSWORD "SMTP password (leave blank if none)"
    while true; do
        prompt_value MAIL_FROM_ADDRESS "Mail from address" "no-reply@${PANEL_DOMAIN}"
        if valid_email "${MAIL_FROM_ADDRESS}"; then
            break
        fi
        warn "Enter a valid email address."
    done
    while true; do
        prompt_value MAIL_FROM_NAME "Mail from name" "Krypton Hosting"
        if [[ -n "${MAIL_FROM_NAME}" ]]; then
            break
        fi
        warn "Enter a sender name."
    done
else
    SMTP_ENABLED="false"
    MAIL_HOST=""
    MAIL_PORT=""
    MAIL_USERNAME=""
    MAIL_PASSWORD=""
    MAIL_ENCRYPTION="none"
    while true; do
        prompt_value MAIL_FROM_ADDRESS "Mail from address" "no-reply@${PANEL_DOMAIN}"
        if valid_email "${MAIL_FROM_ADDRESS}"; then
            break
        fi
        warn "Enter a valid email address."
    done
    prompt_value MAIL_FROM_NAME "Mail from name" "Krypton Hosting"
    info "SMTP is disabled; mail will be written to the panel log until configured."
fi

if confirm "Enable the UI-based settings editor (stored in the database)?" "y"; then
    SETTINGS_UI_ENABLED="true"
else
    SETTINGS_UI_ENABLED="false"
fi
if confirm "Send anonymous telemetry data to Pterodactyl?" "n"; then
    TELEMETRY_ENABLED="true"
else
    TELEMETRY_ENABLED="false"
fi
if confirm "Add HTTP/HTTPS rules to UFW if it is active?" "y"; then
    CONFIGURE_UFW="true"
else
    CONFIGURE_UFW="false"
fi

step "Review installation settings"
cat <<EOF
  Panel URL:          ${PANEL_URL}
  HTTPS:              ${HTTPS_ENABLED} (${HTTPS_MODE})
  Install directory:  ${INSTALL_DIR}
  Database:           ${DB_MODE} - ${DB_HOST}:${DB_PORT}/${DB_DATABASE} (user: ${DB_USERNAME})
  Cache/session/queue: ${CACHE_DRIVER} / ${SESSION_DRIVER} / ${QUEUE_DRIVER}
  Redis:              $([[ "${REDIS_USED}" == "true" ]] && printf '%s - %s:%s' "${REDIS_MODE}" "${REDIS_HOST}" "${REDIS_PORT}" || printf 'not used')
  Timezone:           ${APP_TIMEZONE}
  Admin:              ${ADMIN_USERNAME} <${ADMIN_EMAIL}> (social sign-in)
  Social login:       ${SOCIAL_PROVIDER_SUMMARY}
  SMTP:               $([[ "${SMTP_ENABLED}" == "true" ]] && printf '%s:%s (%s)' "${MAIL_HOST}" "${MAIL_PORT}" "${MAIL_ENCRYPTION}" || printf 'disabled (log driver)')
  Mail from:          ${MAIL_FROM_NAME} <${MAIL_FROM_ADDRESS}>
  Settings editor:    ${SETTINGS_UI_ENABLED}
  Telemetry:          ${TELEMETRY_ENABLED}
EOF
if [[ "${DB_PASSWORD_GENERATED}" == "true" ]]; then
    info "A strong database password was generated and will be saved in .env."
fi
if ! confirm "Proceed with installation?" "y"; then
    info "Installation cancelled."
    exit 0
fi

# =============================================================================
# System packages
# =============================================================================
step "Installing system packages"
CURRENT_STEP="installing system packages"
export DEBIAN_FRONTEND=noninteractive

apt-get update -y
apt-get install -y ca-certificates curl gnupg git unzip zip tar lsb-release openssl cron rsync

if ! apt-cache show "php${PHP_VERSION}-fpm" >/dev/null 2>&1; then
    info "PHP ${PHP_VERSION} is not in the configured repositories; adding the PHP repository..."
    if [[ "${OS_ID}" == "ubuntu" ]]; then
        apt-get install -y software-properties-common
        add-apt-repository -y ppa:ondrej/php
    elif [[ "${OS_ID}" == "debian" ]]; then
        install -d -m 0755 /etc/apt/keyrings
        curl -fsSL https://packages.sury.org/php/apt.gpg -o /etc/apt/keyrings/sury-php.gpg
        chmod 0644 /etc/apt/keyrings/sury-php.gpg
        echo "deb [signed-by=/etc/apt/keyrings/sury-php.gpg] https://packages.sury.org/php/ ${OS_CODENAME} main" > /etc/apt/sources.list.d/sury-php.list
    else
        warn "Automatic PHP repository setup is not supported on ${OS_ID}; trying apt packages anyway."
    fi
    apt-get update -y
fi

apt-get install -y \
    "php${PHP_VERSION}-cli" \
    "php${PHP_VERSION}-fpm" \
    "php${PHP_VERSION}-common" \
    "php${PHP_VERSION}-mysql" \
    "php${PHP_VERSION}-mbstring" \
    "php${PHP_VERSION}-xml" \
    "php${PHP_VERSION}-curl" \
    "php${PHP_VERSION}-zip" \
    "php${PHP_VERSION}-gd" \
    "php${PHP_VERSION}-bcmath" \
    "php${PHP_VERSION}-intl"

PHP_BIN="$(command -v "php${PHP_VERSION}" || true)"
[[ -n "${PHP_BIN}" ]] || die "PHP ${PHP_VERSION} binary was not found after installation."

if ! "${PHP_BIN}" -r 'exit(extension_loaded("sodium") ? 0 : 1);'; then
    if apt-cache show "php${PHP_VERSION}-sodium" >/dev/null 2>&1; then
        apt-get install -y "php${PHP_VERSION}-sodium"
    else
        die "PHP ext-sodium is required by Pterodactyl's dependencies but is not available."
    fi
fi

"${PHP_BIN}" -r '
foreach (["json", "mbstring", "pdo", "pdo_mysql", "posix", "zip", "bcmath", "curl", "xml", "dom", "fileinfo", "sodium"] as $ext) {
    if (!extension_loaded($ext)) {
        fwrite(STDERR, "Missing required PHP extension: {$ext}\n");
        exit(1);
    }
}
'

apt-get install -y nginx

if [[ "${DB_MODE}" == "local" ]]; then
    if ! dpkg -s mariadb-server >/dev/null 2>&1 && ! dpkg -s mysql-server >/dev/null 2>&1; then
        apt-get install -y mariadb-server mariadb-client
    fi
fi

if [[ "${REDIS_USED}" == "true" && "${REDIS_MODE}" == "local" ]]; then
    if ! command -v redis-server >/dev/null 2>&1; then
        apt-get install -y redis-server
    fi
fi

if [[ "${HTTPS_ENABLED}" == "true" && "${HTTPS_MODE}" == "letsencrypt" ]]; then
    if ! command -v certbot >/dev/null 2>&1; then
        apt-get install -y certbot
    fi
fi

ensure_node_yarn() {
    local node_major=0
    if command -v node >/dev/null 2>&1; then
        node_major="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
    fi
    if ! command -v node >/dev/null 2>&1 || (( ${node_major:-0} < 22 )); then
        info "Installing Node.js 22..."
        curl -fsSL https://deb.nodesource.com/setup_22.x -o /tmp/nodesource_setup.sh
        bash /tmp/nodesource_setup.sh
        rm -f /tmp/nodesource_setup.sh
        apt-get install -y nodejs
    fi
    local yarn_major=""
    if command -v yarn >/dev/null 2>&1; then
        yarn_major="$(yarn --version 2>/dev/null | cut -d. -f1 || true)"
    fi
    if [[ "${yarn_major}" != "1" ]]; then
        info "Installing Yarn Classic..."
        npm install -g yarn@1.22.22 --no-audit --no-fund
        hash -r
    fi
    ok "Node.js $(node --version) and Yarn $(yarn --version) are ready."
}
ensure_node_yarn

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
        local lock_backup="/tmp/pterodactyl-yarn.lock.$$"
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

# =============================================================================
# Prepare application directory
# =============================================================================
step "Preparing application files"
CURRENT_STEP="preparing application files"
if [[ "${INSTALL_DIR}" != "${SOURCE_DIR}" ]]; then
    mkdir -p "${INSTALL_DIR}"
    cp -a "${SOURCE_DIR}/." "${INSTALL_DIR}/"
fi
cd "${INSTALL_DIR}"
mkdir -p \
    bootstrap/cache \
    storage/app/private \
    storage/app/public \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs
chmod +x deployment/installer.sh deployment/updater.sh 2>/dev/null || true
cp -f .env.example .env
ok "Application files are in ${INSTALL_DIR}."

# =============================================================================
# Local database
# =============================================================================
if [[ "${DB_MODE}" == "local" ]]; then
    step "Configuring local MariaDB/MySQL"
    CURRENT_STEP="configuring local database server"

    if systemctl cat mariadb.service >/dev/null 2>&1; then
        MYSQL_SERVICE="mariadb.service"
    elif systemctl cat mysql.service >/dev/null 2>&1; then
        MYSQL_SERVICE="mysql.service"
    else
        MYSQL_SERVICE="mariadb.service"
    fi
    systemctl enable --now "${MYSQL_SERVICE}"

    if [[ "${DB_PORT}" != "3306" ]]; then
        PORT_CONF_DIR=""
        if [[ -d /etc/mysql/mariadb.conf.d ]]; then
            PORT_CONF_DIR="/etc/mysql/mariadb.conf.d"
        elif [[ -d /etc/mysql/mysql.conf.d ]]; then
            PORT_CONF_DIR="/etc/mysql/mysql.conf.d"
        fi
        if [[ -n "${PORT_CONF_DIR}" ]]; then
            cat > "${PORT_CONF_DIR}/99-pterodactyl-port.cnf" <<EOF
[mysqld]
port = ${DB_PORT}
EOF
            systemctl restart "${MYSQL_SERVICE}"
        fi
    fi

    MYSQL_CLI="$(command -v mariadb || command -v mysql || true)"
    [[ -n "${MYSQL_CLI}" ]] || die "MySQL/MariaDB client was not found."

    MYSQL_ADMIN_USER="root"
    MYSQL_ADMIN_PASSWORD=""
    mysql_admin() {
        if [[ -n "${MYSQL_ADMIN_PASSWORD}" ]]; then
            MYSQL_PWD="${MYSQL_ADMIN_PASSWORD}" "${MYSQL_CLI}" --protocol=socket -u "${MYSQL_ADMIN_USER}" "$@"
        else
            "${MYSQL_CLI}" --protocol=socket -u "${MYSQL_ADMIN_USER}" "$@"
        fi
    }

    MYSQL_READY="false"
    for _ in {1..30}; do
        if mysql_admin -e 'SELECT 1' >/dev/null 2>&1; then
            MYSQL_READY="true"
            break
        fi
        sleep 1
    done
    if [[ "${MYSQL_READY}" != "true" ]]; then
        warn "Could not connect to local MySQL/MariaDB as root using socket authentication."
        prompt_value MYSQL_ADMIN_USER "Existing MySQL/MariaDB admin username" "root"
        prompt_secret MYSQL_ADMIN_PASSWORD "Existing MySQL/MariaDB admin password"
        if ! mysql_admin -e 'SELECT 1' >/dev/null 2>&1; then
            die "Unable to authenticate to local MySQL/MariaDB."
        fi
    fi

    DB_PASSWORD_SQL="$(sql_escape "${DB_PASSWORD}")"
    DB_USER_SQL="$(sql_escape "${DB_USERNAME}")"
    SQL_STATEMENTS="CREATE DATABASE IF NOT EXISTS \`${DB_DATABASE}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '${DB_USER_SQL}'@'localhost' IDENTIFIED BY '${DB_PASSWORD_SQL}';
ALTER USER '${DB_USER_SQL}'@'localhost' IDENTIFIED BY '${DB_PASSWORD_SQL}';
CREATE USER IF NOT EXISTS '${DB_USER_SQL}'@'127.0.0.1' IDENTIFIED BY '${DB_PASSWORD_SQL}';
ALTER USER '${DB_USER_SQL}'@'127.0.0.1' IDENTIFIED BY '${DB_PASSWORD_SQL}';
GRANT ALL PRIVILEGES ON \`${DB_DATABASE}\`.* TO '${DB_USER_SQL}'@'localhost';
GRANT ALL PRIVILEGES ON \`${DB_DATABASE}\`.* TO '${DB_USER_SQL}'@'127.0.0.1';
FLUSH PRIVILEGES;"
    printf '%s\n' "${SQL_STATEMENTS}" | mysql_admin
    ok "Database '${DB_DATABASE}' and user '${DB_USERNAME}' are ready."
fi

# =============================================================================
# Redis
# =============================================================================
if [[ "${REDIS_USED}" == "true" ]]; then
    step "Configuring Redis"
    CURRENT_STEP="configuring Redis"
    if [[ "${REDIS_MODE}" == "local" ]]; then
        REDIS_SERVICE="redis-server.service"
        if [[ -n "${REDIS_PASSWORD}" && -f /etc/redis/redis.conf ]]; then
            REDIS_PW="${REDIS_PASSWORD}" awk '
                BEGIN { pw = ENVIRON["REDIS_PW"]; line = "requirepass " pw; found = 0 }
                /^[[:space:]]*#?[[:space:]]*requirepass([[:space:]]|$)/ {
                    if (!found) { print line; found = 1 }
                    next
                }
                { print }
                END { if (!found) print line }
            ' /etc/redis/redis.conf > /etc/redis/redis.conf.new
            mv /etc/redis/redis.conf.new /etc/redis/redis.conf
            chown redis:redis /etc/redis/redis.conf 2>/dev/null || true
        fi
        systemctl enable --now "${REDIS_SERVICE}"
        systemctl restart "${REDIS_SERVICE}"
    fi

    if command -v redis-cli >/dev/null 2>&1; then
        REDIS_PING=""
        if [[ -n "${REDIS_PASSWORD}" ]]; then
            REDIS_PING="$(REDISCLI_AUTH="${REDIS_PASSWORD}" redis-cli -h "${REDIS_HOST}" -p "${REDIS_PORT}" ping 2>/dev/null || true)"
        else
            REDIS_PING="$(redis-cli -h "${REDIS_HOST}" -p "${REDIS_PORT}" ping 2>/dev/null || true)"
        fi
        if [[ "${REDIS_PING}" != "PONG" ]]; then
            die "Unable to connect to Redis at ${REDIS_HOST}:${REDIS_PORT}. Check the host, port, password, and Redis service."
        fi
        ok "Redis connection verified."
    elif [[ "${REDIS_MODE}" == "local" ]]; then
        die "redis-cli was not found after installing Redis."
    else
        warn "redis-cli is not installed; skipping the remote Redis connection test."
    fi
fi

run_as_web() {
    if command -v runuser >/dev/null 2>&1; then
        runuser -u "${WEB_USER}" -- "$@"
    else
        sudo -u "${WEB_USER}" -- "$@"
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

# =============================================================================
# PHP dependencies (Composer)
# =============================================================================
step "Installing PHP dependencies with Composer"
CURRENT_STEP="installing PHP dependencies with Composer"
export COMPOSER_ALLOW_SUPERUSER=1
export PHP_BINARY="${PHP_BIN}"
COMPOSER_BIN="/usr/local/bin/composer"

if [[ ! -x "${COMPOSER_BIN}" ]] || ! "${PHP_BIN}" "${COMPOSER_BIN}" --version 2>/dev/null | grep -q 'Composer version 2\.'; then
    info "Downloading Composer..."
    EXPECTED_SIG="$(curl -fsSL https://composer.github.io/installer.sig)"
    curl -fsSL https://getcomposer.org/installer -o /tmp/composer-setup.php
    ACTUAL_SIG="$("${PHP_BIN}" -r 'echo hash_file("sha384", "/tmp/composer-setup.php");')"
    if [[ "${EXPECTED_SIG}" != "${ACTUAL_SIG}" ]]; then
        rm -f /tmp/composer-setup.php
        die "Composer installer signature verification failed."
    fi
    "${PHP_BIN}" /tmp/composer-setup.php --quiet --install-dir=/usr/local/bin --filename=composer
    rm -f /tmp/composer-setup.php
    chmod 0755 "${COMPOSER_BIN}"
fi

cd "${INSTALL_DIR}"
if ! ensure_composer_lock_dependencies; then
    die "Could not update composer.lock for the social authentication package. Fix the dependency/network error above before retrying."
fi
if ! "${PHP_BIN}" -d memory_limit=-1 "${COMPOSER_BIN}" install \
    --no-dev --prefer-dist --no-interaction --no-progress --optimize-autoloader; then
    die "Composer install failed. Fix the dependency/network error above, then clean up any partial installation before retrying."
fi
ok "PHP dependencies installed."

# =============================================================================
# Environment configuration (.env)
# =============================================================================
step "Configuring application environment (.env)"
CURRENT_STEP="configuring .env"
cd "${INSTALL_DIR}"

set_env_value APP_NAME "Krypton Hosting"
set_env_value APP_ENV production
set_env_value APP_DEBUG false

if ! "${PHP_BIN}" "${INSTALL_DIR}/artisan" key:generate --force --no-interaction; then
    die "Failed to generate the application encryption key (APP_KEY)."
fi

CURRENT_STEP="testing database connection"
if ! DB_TEST_HOST="${DB_HOST}" \
    DB_TEST_PORT="${DB_PORT}" \
    DB_TEST_DATABASE="${DB_DATABASE}" \
    DB_TEST_USERNAME="${DB_USERNAME}" \
    DB_TEST_PASSWORD="${DB_PASSWORD}" \
    "${PHP_BIN}" -r '
$dsn = sprintf(
    "mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4",
    getenv("DB_TEST_HOST"),
    getenv("DB_TEST_PORT"),
    getenv("DB_TEST_DATABASE")
);
try {
    new PDO($dsn, getenv("DB_TEST_USERNAME"), getenv("DB_TEST_PASSWORD"), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_TIMEOUT => 5,
    ]);
} catch (Throwable $e) {
    fwrite(STDERR, "Database connection error: " . $e->getMessage() . PHP_EOL);
    exit(1);
}
'; then
    die "Database connection test failed. Verify the database host, port, database, username, and password, and make sure the server accepts connections from this machine."
fi

set_env_value DB_CONNECTION mysql
set_env_value DB_HOST "${DB_HOST}"
set_env_value DB_PORT "${DB_PORT}"
set_env_value DB_DATABASE "${DB_DATABASE}"
set_env_value DB_USERNAME "${DB_USERNAME}"
set_env_value DB_PASSWORD "${DB_PASSWORD}"

TELEMETRY_ARG="0"
if [[ "${TELEMETRY_ENABLED}" == "true" ]]; then
    TELEMETRY_ARG="1"
fi

APP_SETUP_ARGS=(
    p:environment:setup
    --author="${SERVICE_AUTHOR_EMAIL}"
    --url="${PANEL_URL}"
    --timezone="${APP_TIMEZONE}"
    --cache="${CACHE_DRIVER}"
    --session="${SESSION_DRIVER}"
    --queue="${QUEUE_DRIVER}"
    --settings-ui="${SETTINGS_UI_ENABLED}"
    --telemetry="${TELEMETRY_ARG}"
    --new-salt
    --no-interaction
)
if [[ "${REDIS_USED}" == "true" ]]; then
    APP_SETUP_ARGS+=(
        --redis-host="${REDIS_HOST}"
        --redis-pass="${REDIS_PASSWORD}"
        --redis-port="${REDIS_PORT}"
    )
fi
if ! "${PHP_BIN}" "${INSTALL_DIR}/artisan" "${APP_SETUP_ARGS[@]}"; then
    die "Failed to write the application settings to .env."
fi

if [[ "${HTTPS_ENABLED}" == "true" ]]; then
    set_env_value SESSION_SECURE_COOKIE true
else
    set_env_value SESSION_SECURE_COOKIE false
fi

MAIL_MAILER_VALUE="log"
MAIL_ENCRYPTION_VALUE=""
if [[ "${SMTP_ENABLED}" == "true" ]]; then
    MAIL_MAILER_VALUE="smtp"
    MAIL_ENCRYPTION_VALUE="${MAIL_ENCRYPTION}"
    if [[ "${MAIL_ENCRYPTION_VALUE}" == "none" ]]; then
        MAIL_ENCRYPTION_VALUE=""
    fi
fi
set_env_value MAIL_MAILER "${MAIL_MAILER_VALUE}"
set_env_value MAIL_DRIVER "${MAIL_MAILER_VALUE}"
set_env_value MAIL_HOST "${MAIL_HOST}"
set_env_value MAIL_PORT "${MAIL_PORT}"
set_env_value MAIL_USERNAME "${MAIL_USERNAME}"
set_env_value MAIL_PASSWORD "${MAIL_PASSWORD}"
set_env_value MAIL_ENCRYPTION "${MAIL_ENCRYPTION_VALUE}"
set_env_value MAIL_FROM_ADDRESS "${MAIL_FROM_ADDRESS}"
set_env_value MAIL_FROM_NAME "${MAIL_FROM_NAME}"
if [[ "${PANEL_DOMAIN}" != "localhost" ]] && ! is_ipv4 "${PANEL_DOMAIN}" && [[ "${PANEL_DOMAIN}" == *.* ]]; then
    set_env_value MAIL_EHLO_DOMAIN "${PANEL_DOMAIN}"
fi

set_env_value GOOGLE_ENABLED "${GOOGLE_ENABLED}"
set_env_value GOOGLE_CLIENT_ID "${GOOGLE_CLIENT_ID}"
set_env_value GOOGLE_CLIENT_SECRET "${GOOGLE_CLIENT_SECRET}"
set_env_value GITHUB_ENABLED "${GITHUB_ENABLED}"
set_env_value GITHUB_CLIENT_ID "${GITHUB_CLIENT_ID}"
set_env_value GITHUB_CLIENT_SECRET "${GITHUB_CLIENT_SECRET}"
set_env_value DISCORD_ENABLED "${DISCORD_ENABLED}"
set_env_value DISCORD_CLIENT_ID "${DISCORD_CLIENT_ID}"
set_env_value DISCORD_CLIENT_SECRET "${DISCORD_CLIENT_SECRET}"

if ! grep -qE '^APP_KEY=base64:.+' .env; then
    die "APP_KEY is missing from .env after key generation."
fi
if ! grep -qE '^HASHIDS_SALT=.+' .env; then
    die "HASHIDS_SALT is missing from .env after environment setup."
fi
chmod 0600 .env
ok "Environment file configured."

# =============================================================================
# Database migrations and seeds
# =============================================================================
step "Migrating database and seeding nests/eggs"
CURRENT_STEP="running database migrations"
if ! "${PHP_BIN}" "${INSTALL_DIR}/artisan" migrate --force --seed --no-interaction; then
    die "Database migration or seeding failed. Check the database credentials and the MySQL/MariaDB server logs."
fi
ok "Database migrated and seeded."

# =============================================================================
# Administrator account
# =============================================================================
step "Creating administrator account"
CURRENT_STEP="creating administrator account"
ADMIN_ALREADY_EXISTS="false"
if (cd "${INSTALL_DIR}" && \
    ADMIN_CHECK_EMAIL="${ADMIN_EMAIL}" \
    ADMIN_CHECK_USERNAME="${ADMIN_USERNAME}" \
    "${PHP_BIN}" -r '
require "vendor/autoload.php";
$app = require "bootstrap/app.php";
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$exists = Pterodactyl\Models\User::query()
    ->where("email", getenv("ADMIN_CHECK_EMAIL"))
    ->orWhere("username", getenv("ADMIN_CHECK_USERNAME"))
    ->exists();
exit($exists ? 0 : 1);
' >/dev/null 2>&1); then
    ADMIN_ALREADY_EXISTS="true"
fi
if [[ "${ADMIN_ALREADY_EXISTS}" == "true" ]]; then
    warn "An account with email '${ADMIN_EMAIL}' or username '${ADMIN_USERNAME}' already exists; keeping the existing account (for example after a previous partial install)."
else
    if ! "${PHP_BIN}" "${INSTALL_DIR}/artisan" p:user:make \
        --email="${ADMIN_EMAIL}" \
        --username="${ADMIN_USERNAME}" \
        --name-first="${ADMIN_FIRST}" \
        --name-last="${ADMIN_LAST}" \
        --no-password \
        --admin=1 \
        --no-interaction; then
        die "Failed to create the administrator account. The email/username may already exist, or a value failed validation."
    fi
    ok "Administrator '${ADMIN_USERNAME}' (${ADMIN_EMAIL}) created."
fi

# =============================================================================
# Frontend assets
# =============================================================================
step "Building frontend assets (this can take a few minutes)"
CURRENT_STEP="building frontend assets"
cd "${INSTALL_DIR}"
if ! yarn_install_dependencies "${INSTALL_DIR}"; then
    die "yarn install failed. Check outbound network access to registry.yarnpkg.com and registry.npmjs.org, and the error above."
fi
if ! yarn run build:production; then
    die "Frontend asset build failed. Check the webpack output above."
fi
if [[ ! -f "${INSTALL_DIR}/public/assets/manifest.json" ]]; then
    die "Frontend asset build finished but public/assets/manifest.json is missing."
fi
ok "Frontend assets built."

# =============================================================================
# Permissions
# =============================================================================
step "Setting file ownership and permissions"
CURRENT_STEP="setting file permissions"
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
fix_permissions

CURRENT_STEP="clearing stale caches"
if ! run_as_web "${PHP_BIN}" "${INSTALL_DIR}/artisan" optimize:clear --no-interaction; then
    die "Failed to clear application caches as ${WEB_USER}. Check storage/bootstrap-cache permissions and Redis."
fi
ok "Ownership and permissions set."

# =============================================================================
# Nginx and PHP-FPM
# =============================================================================
step "Configuring PHP-FPM, Nginx and HTTPS"
CURRENT_STEP="configuring web server"

systemctl enable --now "${PHP_FPM_SERVICE}"
PHP_FPM_PASS="unix:${PHP_FPM_SOCK}"
if [[ ! -S "${PHP_FPM_SOCK}" ]]; then
    DETECTED_FPM_LISTEN="$(awk -F= '/^[[:space:]]*listen[[:space:]]*=/{gsub(/[[:space:]]/,"",$2); print $2; exit}' "/etc/php/${PHP_VERSION}/fpm/pool.d/www.conf" 2>/dev/null || true)"
    if [[ -n "${DETECTED_FPM_LISTEN}" ]]; then
        if [[ "${DETECTED_FPM_LISTEN}" == /* ]]; then
            PHP_FPM_SOCK="${DETECTED_FPM_LISTEN}"
            PHP_FPM_PASS="unix:${PHP_FPM_SOCK}"
        else
            PHP_FPM_PASS="${DETECTED_FPM_LISTEN}"
        fi
    fi
fi
for _ in {1..15}; do
    if [[ "${PHP_FPM_PASS}" == unix:* ]]; then
        if [[ -S "${PHP_FPM_PASS#unix:}" ]]; then
            break
        fi
    else
        break
    fi
    sleep 1
done
if [[ "${PHP_FPM_PASS}" == unix:* && ! -S "${PHP_FPM_PASS#unix:}" ]]; then
    die "PHP-FPM socket ${PHP_FPM_PASS#unix:} was not created. Check: systemctl status ${PHP_FPM_SERVICE}"
fi

NGINX_AVAILABLE="/etc/nginx/sites-available/pterodactyl.conf"
NGINX_ENABLED="/etc/nginx/sites-enabled/pterodactyl.conf"
mkdir -p /etc/nginx/sites-available /etc/nginx/sites-enabled

LISTEN_IPV6_80=""
LISTEN_IPV6_443=""
if [[ -f /proc/net/if_inet6 ]]; then
    LISTEN_IPV6_80="    listen [::]:80;"
    LISTEN_IPV6_443="    listen [::]:443 ssl http2;"
fi

write_http_site() {
    cat > "${NGINX_AVAILABLE}" <<EOF
server {
    listen 80;
${LISTEN_IPV6_80}
    server_name ${PANEL_DOMAIN};

    root ${INSTALL_DIR}/public;
    index index.php;
    charset utf-8;

    access_log /var/log/nginx/pterodactyl.app-access.log;
    error_log /var/log/nginx/pterodactyl.app-error.log error;

    client_max_body_size 100m;
    client_body_timeout 120s;
    sendfile off;

    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Content-Security-Policy "frame-ancestors 'self'" always;

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    location ~ /\.(?!well-known).* {
        deny all;
    }

    location ~ \.php\$ {
        fastcgi_split_path_info ^(.+\.php)(/.+)\$;
        fastcgi_pass ${PHP_FPM_PASS};
        fastcgi_index index.php;
        include fastcgi_params;
        fastcgi_param PHP_VALUE "upload_max_filesize = 100M \n post_max_size=100M";
        fastcgi_param SCRIPT_FILENAME \$document_root\$fastcgi_script_name;
        fastcgi_param HTTP_PROXY "";
        fastcgi_intercept_errors off;
        fastcgi_buffer_size 16k;
        fastcgi_buffers 4 16k;
        fastcgi_connect_timeout 300;
        fastcgi_send_timeout 300;
        fastcgi_read_timeout 300;
    }
}
EOF
}

write_https_site() {
    cat > "${NGINX_AVAILABLE}" <<EOF
server {
    listen 80;
${LISTEN_IPV6_80}
    server_name ${PANEL_DOMAIN};

    location ^~ /.well-known/acme-challenge/ {
        root ${INSTALL_DIR}/public;
        default_type "text/plain";
        try_files \$uri =404;
    }

    location / {
        return 301 https://\$host\$request_uri;
    }
}

server {
    listen 443 ssl http2;
${LISTEN_IPV6_443}
    server_name ${PANEL_DOMAIN};

    root ${INSTALL_DIR}/public;
    index index.php;
    charset utf-8;

    access_log /var/log/nginx/pterodactyl.app-access.log;
    error_log /var/log/nginx/pterodactyl.app-error.log error;

    client_max_body_size 100m;
    client_body_timeout 120s;
    sendfile off;

    ssl_certificate ${SSL_CERT_PATH};
    ssl_certificate_key ${SSL_KEY_PATH};
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Content-Security-Policy "frame-ancestors 'self'" always;

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    location ~ /\.(?!well-known).* {
        deny all;
    }

    location ~ \.php\$ {
        fastcgi_split_path_info ^(.+\.php)(/.+)\$;
        fastcgi_pass ${PHP_FPM_PASS};
        fastcgi_index index.php;
        include fastcgi_params;
        fastcgi_param PHP_VALUE "upload_max_filesize = 100M \n post_max_size=100M";
        fastcgi_param SCRIPT_FILENAME \$document_root\$fastcgi_script_name;
        fastcgi_param HTTP_PROXY "";
        fastcgi_intercept_errors off;
        fastcgi_buffer_size 16k;
        fastcgi_buffers 4 16k;
        fastcgi_connect_timeout 300;
        fastcgi_send_timeout 300;
        fastcgi_read_timeout 300;
    }
}
EOF
}

if [[ "${CONFIGURE_UFW}" == "true" ]] && command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q "Status: active"; then
    ufw allow 80/tcp >/dev/null || warn "Could not add UFW rule for port 80."
    ufw allow 443/tcp >/dev/null || warn "Could not add UFW rule for port 443."
    ok "Opened ports 80 and 443 in UFW."
fi

if [[ "${HTTPS_ENABLED}" == "true" && "${HTTPS_MODE}" == "letsencrypt" ]]; then
    info "Requesting a Let's Encrypt certificate for ${PANEL_DOMAIN}..."
    write_http_site
    ln -sfn "${NGINX_AVAILABLE}" "${NGINX_ENABLED}"
    if [[ -L /etc/nginx/sites-enabled/default ]]; then
        rm -f /etc/nginx/sites-enabled/default
    fi
    if ! nginx -t; then
        die "Nginx configuration test failed before requesting the certificate."
    fi
    systemctl enable --now nginx
    systemctl reload nginx
    if ! certbot certonly --webroot \
        --webroot-path "${INSTALL_DIR}/public" \
        --domain "${PANEL_DOMAIN}" \
        --email "${LE_EMAIL}" \
        --agree-tos --no-eff-email --non-interactive --keep-until-expiring; then
        die "Let's Encrypt certificate request failed. Make sure ${PANEL_DOMAIN} resolves to this server and ports 80/443 are reachable, then clean up the partial installation and retry."
    fi
    SSL_CERT_PATH="/etc/letsencrypt/live/${PANEL_DOMAIN}/fullchain.pem"
    SSL_KEY_PATH="/etc/letsencrypt/live/${PANEL_DOMAIN}/privkey.pem"
    if [[ ! -r "${SSL_CERT_PATH}" || ! -r "${SSL_KEY_PATH}" ]]; then
        die "Let's Encrypt certificate files were not found at ${SSL_CERT_PATH} / ${SSL_KEY_PATH}."
    fi
    ok "Let's Encrypt certificate obtained."
fi

if [[ "${HTTPS_ENABLED}" == "true" && "${HTTPS_MODE}" == "selfsigned" ]]; then
    info "Generating a self-signed certificate..."
    install -d -m 0755 /etc/ssl/pterodactyl
    SSL_CERT_PATH="/etc/ssl/pterodactyl/${PANEL_DOMAIN}.crt"
    SSL_KEY_PATH="/etc/ssl/pterodactyl/${PANEL_DOMAIN}.key"
    SAN_TYPE="DNS"
    if is_ipv4 "${PANEL_DOMAIN}"; then
        SAN_TYPE="IP"
    fi
    if ! openssl req -x509 -nodes -newkey rsa:2048 -days 3650 \
        -keyout "${SSL_KEY_PATH}" \
        -out "${SSL_CERT_PATH}" \
        -subj "/CN=${PANEL_DOMAIN}" \
        -addext "subjectAltName=${SAN_TYPE}:${PANEL_DOMAIN}" >/dev/null 2>&1; then
        die "Failed to generate a self-signed certificate with OpenSSL."
    fi
    chmod 0600 "${SSL_KEY_PATH}"
    chmod 0644 "${SSL_CERT_PATH}"
    ok "Self-signed certificate created at ${SSL_CERT_PATH}."
fi

if [[ "${HTTPS_ENABLED}" == "true" ]]; then
    if [[ ! -r "${SSL_CERT_PATH}" || ! -r "${SSL_KEY_PATH}" ]]; then
        die "SSL certificate or key file is not readable (${SSL_CERT_PATH} / ${SSL_KEY_PATH})."
    fi
    write_https_site
else
    write_http_site
fi

ln -sfn "${NGINX_AVAILABLE}" "${NGINX_ENABLED}"
if [[ -L /etc/nginx/sites-enabled/default ]]; then
    rm -f /etc/nginx/sites-enabled/default
fi
if ! nginx -t; then
    die "Nginx configuration test failed. Review the error above and check ${NGINX_AVAILABLE}."
fi
systemctl enable --now nginx
systemctl reload nginx
ok "Nginx is serving ${PANEL_URL}."

# =============================================================================
# Queue worker and cron
# =============================================================================
step "Configuring queue worker and scheduler"
CURRENT_STEP="configuring queue worker"
cat > "/etc/systemd/system/${QUEUE_SERVICE}" <<EOF
[Unit]
Description=Pterodactyl Queue Worker
After=network.target redis-server.service mariadb.service mysql.service

[Service]
User=${WEB_USER}
Group=${WEB_GROUP}
Restart=always
RestartSec=5
WorkingDirectory=${INSTALL_DIR}
ExecStart=${PHP_BIN} ${INSTALL_DIR}/artisan queue:work --queue=high,standard,low --sleep=3 --tries=3
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable --now "${QUEUE_SERVICE}"

CURRENT_STEP="configuring cron scheduler"
cat > /etc/cron.d/pterodactyl <<EOF
# Pterodactyl scheduled tasks
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
* * * * * ${WEB_USER} ${PHP_BIN} ${INSTALL_DIR}/artisan schedule:run >> /dev/null 2>&1
EOF
chmod 0644 /etc/cron.d/pterodactyl
chown root:root /etc/cron.d/pterodactyl
if systemctl list-unit-files cron.service >/dev/null 2>&1; then
    systemctl enable --now cron >/dev/null 2>&1 || warn "Could not start the cron service; make sure cron is running so scheduled tasks execute."
fi
ok "Queue worker and cron scheduler configured."

# =============================================================================
# Save deployment metadata (no secrets)
# =============================================================================
CURRENT_STEP="saving deployment metadata"
mkdir -p "${CONFIG_DIR}"
{
    echo "# Pterodactyl deployment metadata generated by deployment/installer.sh"
    echo "# Contains no secrets; safe to source from deployment/updater.sh"
    printf 'INSTALL_DIR=%q\n' "${INSTALL_DIR}"
    printf 'PANEL_URL=%q\n' "${PANEL_URL}"
    printf 'PANEL_SCHEME=%q\n' "${PANEL_SCHEME}"
    printf 'PANEL_DOMAIN=%q\n' "${PANEL_DOMAIN}"
    printf 'HTTPS_ENABLED=%q\n' "${HTTPS_ENABLED}"
    printf 'HTTPS_MODE=%q\n' "${HTTPS_MODE}"
    printf 'WEB_USER=%q\n' "${WEB_USER}"
    printf 'WEB_GROUP=%q\n' "${WEB_GROUP}"
    printf 'PHP_VERSION=%q\n' "${PHP_VERSION}"
    printf 'PHP_BIN=%q\n' "${PHP_BIN}"
    printf 'PHP_FPM_SERVICE=%q\n' "${PHP_FPM_SERVICE}"
    printf 'PHP_FPM_SOCK=%q\n' "${PHP_FPM_SOCK}"
    printf 'QUEUE_SERVICE=%q\n' "${QUEUE_SERVICE}"
    printf 'NGINX_SITE=%q\n' "${NGINX_AVAILABLE}"
    printf 'DB_MODE=%q\n' "${DB_MODE}"
    printf 'DB_HOST=%q\n' "${DB_HOST}"
    printf 'DB_PORT=%q\n' "${DB_PORT}"
    printf 'DB_DATABASE=%q\n' "${DB_DATABASE}"
    printf 'DB_USERNAME=%q\n' "${DB_USERNAME}"
    printf 'REDIS_USED=%q\n' "${REDIS_USED}"
    printf 'REDIS_MODE=%q\n' "${REDIS_MODE}"
    printf 'REDIS_HOST=%q\n' "${REDIS_HOST}"
    printf 'REDIS_PORT=%q\n' "${REDIS_PORT}"
    printf 'CACHE_DRIVER=%q\n' "${CACHE_DRIVER}"
    printf 'SESSION_DRIVER=%q\n' "${SESSION_DRIVER}"
    printf 'QUEUE_DRIVER=%q\n' "${QUEUE_DRIVER}"
    printf 'MYSQL_SERVICE=%q\n' "${MYSQL_SERVICE}"
    printf 'REDIS_SERVICE=%q\n' "${REDIS_SERVICE}"
} > "${DEPLOYMENT_CONF}"
chmod 0644 "${DEPLOYMENT_CONF}"
ok "Deployment metadata saved to ${DEPLOYMENT_CONF}."

# =============================================================================
# Verification
# =============================================================================
step "Verifying installation"
CURRENT_STEP="verifying installation"

sleep 2
if ! systemctl is-active --quiet "${QUEUE_SERVICE}"; then
    error "Queue worker service ${QUEUE_SERVICE} is not active."
    journalctl -u "${QUEUE_SERVICE}" -n 25 --no-pager >&2 || true
    die "Queue worker failed to start. Fix the error shown above."
fi

HEALTH_URL="${PANEL_URL}/"
if [[ "${HTTPS_ENABLED}" == "true" ]]; then
    HEALTH_PORT="443"
else
    HEALTH_PORT="80"
fi
HEALTH_OK="false"
HTTP_CODE=""
HEALTH_CURL_ARGS=(-k -sS -o /tmp/pterodactyl-health.out -w '%{http_code}' --max-time 10)
if ! is_ipv4 "${PANEL_DOMAIN}"; then
    HEALTH_CURL_ARGS+=(--resolve "${PANEL_DOMAIN}:${HEALTH_PORT}:127.0.0.1")
fi
for _ in {1..15}; do
    HTTP_CODE="$(curl "${HEALTH_CURL_ARGS[@]}" "${HEALTH_URL}" 2>/dev/null || true)"
    if [[ "${HTTP_CODE}" =~ ^(2|3)[0-9][0-9]$ ]]; then
        HEALTH_OK="true"
        break
    fi
    sleep 2
done
rm -f /tmp/pterodactyl-health.out 2>/dev/null || true

if [[ "${HEALTH_OK}" != "true" ]]; then
    error "Panel health check failed for ${HEALTH_URL} (last HTTP status: ${HTTP_CODE:-none})."
    error "Inspect the logs with: tail -n 50 ${INSTALL_DIR}/storage/logs/laravel.log"
    error "and: tail -n 50 /var/log/nginx/pterodactyl.app-error.log"
    die "The panel did not respond successfully after installation."
fi
ok "Panel responded with HTTP ${HTTP_CODE} at ${HEALTH_URL}."
ok "Queue worker ${QUEUE_SERVICE} is active."
ok "PHP-FPM ${PHP_FPM_SERVICE} is active; Nginx is active."

CURRENT_STEP="finished"
printf '\n%s============================================================%s\n' "${C_GREEN}" "${C_RESET}"
printf '%s Krypton Hosting panel installed successfully%s\n' "${C_GREEN}" "${C_RESET}"
printf '%s============================================================%s\n' "${C_GREEN}" "${C_RESET}"
cat <<EOF
  Panel URL:      ${PANEL_URL}
  Admin URL:      ${PANEL_URL}/admin
  Admin login:    ${ADMIN_USERNAME} <${ADMIN_EMAIL}> (social sign-in)
  Install path:   ${INSTALL_DIR}
  Web server:     Nginx (${HTTPS_ENABLED} / ${HTTPS_MODE})
  Queue worker:   systemctl status ${QUEUE_SERVICE}
  Scheduler:      /etc/cron.d/pterodactyl
  Metadata file:  ${DEPLOYMENT_CONF}

  Update later with:
    sudo bash ${INSTALL_DIR}/deployment/updater.sh

  Note: panel login uses social providers only. Sign in with the configured provider
        using the admin email above (${ADMIN_EMAIL}), then add or change providers in
        Admin -> Settings -> Auth.
EOF


