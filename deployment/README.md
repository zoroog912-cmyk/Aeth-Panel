# Krypton Hosting Panel Deployment Scripts (Pterodactyl v1)

These scripts install and update the official Pterodactyl v1 panel on Ubuntu
22.04/24.04 or Debian 12/13. Run them as root.

## Supported layouts

### 1. Panel files directly in `/var/www`

Upload or clone the full repository contents directly into `/var/www` so that
`/var/www/artisan`, `/var/www/deployment/installer.sh` and
`/var/www/deployment/updater.sh` exist. Then run:

```bash
sudo bash /var/www/deployment/installer.sh
```

When the installer asks for the **Installation directory**, press Enter to
accept the detected default `/var/www`. It installs in place (the existing
files in `/var/www` are used directly; `/var/www/html` is left untouched).

Update later with:

```bash
sudo bash /var/www/deployment/updater.sh
```

### 2. Panel files in another directory (for example `/var/www/pterodactyl`)

Upload or clone the repository into `/var/www/pterodactyl` (or any directory
outside `/var/www`) and run:

```bash
sudo bash deployment/installer.sh
```

Press Enter at the installation directory prompt to use the default
`/var/www/pterodactyl`. If the repository lives in another folder, accept or
change the prompted destination. The installer copies the application files
there and keeps the full installation at that path.

Update later with:

```bash
sudo bash /var/www/pterodactyl/deployment/updater.sh
```

If the files were copied without `.git`, the updater creates a local snapshot
on first run so it can still update and roll back.

## Installer notes

- The installer asks for the panel URL, HTTPS method (Let's Encrypt, existing
  certificate, self-signed, or HTTP only), database, Redis, drivers, admin
  account, timezone, SMTP, telemetry and UFW before making changes.
- It supports local MariaDB/MySQL and Redis, or remote servers.
- It installs PHP 8.3, Composer 2, Node.js 22, Yarn Classic, Nginx and the
  required PHP extensions if they are missing.
- It builds the production frontend assets, migrates and seeds the database,
  creates the admin user, configures the queue worker and cron, and checks
  that the panel responds over HTTP.
- If installation fails partway through, fix the reported error, remove the
  partial installation files/`.env` (and any database/user it created), then
  run the installer again. Do not remove `/etc/pterodactyl` unless you also
  want to reset saved updater defaults.

## Updater notes

- Keep this whole Krypton Hosting project in your own GitHub repository (including
  `deployment/`, the Krypton Hosting views, and `public/og-krypton-hosting.png`) and point
  the updater at that repository and branch. Upload the current
  `deployment/updater.sh` to the server once before the first update from your
  repository so the server uses this version.
- Every run asks for the GitHub repository URL, branch, username and token.
  Leave username and token blank for a public repository. Non-secret defaults
  are saved in `/etc/pterodactyl/updater.conf` (mode `0600`); the token is
  passed to Git only for that run through `GIT_ASKPASS` and is never saved.
- The updater pulls the latest tracked files from your repository, so updates
  you push to GitHub (including the deployment scripts and Discord preview
  files) are applied automatically. The existing `.gitignore` keeps runtime
  data out of Git: `.env*`, `vendor/`, `node_modules/`, `public/assets/`,
  `storage/`, `bootstrap/cache/`, SQLite databases and logs.
- The updater itself preserves `.env` and `public/assets/` on the server,
  installs PHP/frontend dependencies, rebuilds assets when frontend sources
  change, runs `migrate --force --seed`, clears caches, fixes ownership,
  restarts PHP-FPM, Nginx and the queue worker, and checks the panel responds.
- If any update step or the health check fails, it rolls back the commit,
  dependencies, assets, `.env`, `deployment/` and any newly applied
  migrations, then verifies the previous version responds. Take a database
  backup before major updates.

## Discord link preview

The public panel pages include Open Graph/Twitter metadata with the Krypton Hosting
description and the 1200x630 preview image at `/og-krypton-hosting.png`.
`public/robots.txt` allows Discord's crawler to read the page while keeping
other crawlers blocked. No frontend rebuild is needed for these metadata
changes; if an existing installation still serves cached views, run
`sudo -u www-data php artisan view:clear` in the panel directory.

Use `deployment/updater.sh` for updates instead of manually running
`git reset`, `git checkout` or `git clean` on the server. Runtime data such
as `.env`, `vendor/`, `node_modules/`, `public/assets/`, `storage/` and
`bootstrap/cache/` is ignored by Git and protected by the updater.
