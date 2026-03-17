#!/bin/bash

echo "Starting production entrypoint script..."

# Set Laravel application key for production
if ! grep -q '^APP_KEY=base64:' /var/www/html/.env; then
    echo "APP_KEY not found. Generating application key..."
    php artisan key:generate --force
else
    echo "APP_KEY already set."
fi

# Migrations (assuming container already has an MySQL service)
echo "Running database migrations..."
php artisan migrate --force

# Python (TBA)

# Create sentinel file for readiness (optional)
echo "Creating readiness sentinel file..."
touch /tmp/app_ready

# Start PHP-FPM in the background
php-fpm &

# Start Nginx in the foreground
nginx -g "daemon off;"