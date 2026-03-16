#!/bin/bash

# Log startup
echo "Starting production entrypoint script..."

# Ensure the application key is set
if ! grep -q '^APP_KEY=base64:' /var/www/html/.env; then
    echo "APP_KEY not found. Generating application key..."
    php artisan key:generate --force
else
    echo "APP_KEY already set."
fi

# Run database migrations (optional, uncomment if needed)
# echo "Running database migrations..."
# php artisan migrate --force

# Create sentinel file for readiness
echo "Creating readiness sentinel file..."
touch /tmp/app_ready

# Start supervisord (manages PHP-FPM and Nginx)
echo "Starting supervisord..."
exec supervisord -c /etc/supervisor/conf.d/supervisord.conf