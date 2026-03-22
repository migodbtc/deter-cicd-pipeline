#!/bin/bash

echo "Starting production entrypoint script..."

# Clear all previous cache
echo "Clearing application cache..."
php artisan optimize:clear

# Set Laravel application key for production
if ! grep -q '^APP_KEY=base64:' /var/www/html/.env; then
    echo "APP_KEY not found. Generating application key..."
    php artisan key:generate --force
else
    echo "APP_KEY already set."
fi

# Cache configuration, routes, and views
echo "Caching configuration..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Migrations (assuming container already has an MySQL service)
echo "Running database migrations..."
php artisan migrate --force

# Seed baseline data only when explicitly enabled
if [ "${RUN_DB_SEED:-true}" = "true" ]; then
    echo "Running database seeders..."
    php artisan db:seed --force || echo "Seeding skipped or failed; continuing startup."
else
    echo "RUN_DB_SEED is not true. Skipping database seeding."
fi

# Python (TBA)

# Create sentinel file for readiness (optional)
echo "Creating readiness sentinel file..."
touch /tmp/app_ready

# Start Supervisor, which will manage PHP-FPM and Nginx
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf