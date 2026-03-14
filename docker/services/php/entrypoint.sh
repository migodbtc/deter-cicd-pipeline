#!/bin/bash

# Generate app key if not already set
if ! grep -q '^APP_KEY=base64:' /var/www/html/.env; then
    php artisan key:generate --force
fi

# Run database migrations
php artisan migrate --force

# Create sentinel file for readiness
touch /tmp/app_ready

# Start supervisord (manages PHP-FPM and Nginx)
exec supervisord -c /etc/supervisor/conf.d/supervisord.conf