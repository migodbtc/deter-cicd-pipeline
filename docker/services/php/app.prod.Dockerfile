# --- STAGE 1: COMPOSER/PHP-FPM ---
FROM php:8.2-fpm AS composer-builder

WORKDIR /var/www/html

# Install dependencies
RUN apt-get update && apt-get install -y \
    git curl zip unzip libpng-dev libonig-dev libxml2-dev libzip-dev \
    && docker-php-ext-install pdo pdo_mysql mbstring exif pcntl bcmath gd zip \
    && pecl install redis && docker-php-ext-enable redis \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Copy composer binary
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Copy Laravel app
COPY app/web ./

# Install composer dependencies
RUN composer install --no-dev --no-interaction --prefer-dist

# Generate wayfinder routes and actions
RUN php artisan wayfinder:generate --with-form

# --- STAGE 2: REACT/VITE ---
FROM node:22.22-alpine AS frontend-builder

WORKDIR /var/www/html

# Install pnpm and dependencies
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy package manifests and source code
COPY app/web/package.json app/web/pnpm-lock.yaml app/web/pnpm-workspace.yaml ./
COPY app/web/tsconfig.json ./
COPY app/web/vite.config.ts ./
COPY app/web/resources ./resources

# Copy wayfinder-generated TS files from PHP stage
COPY --from=composer-builder /var/www/html/resources/js/routes ./resources/js/routes
COPY --from=composer-builder /var/www/html/resources/js/actions ./resources/js/actions
COPY --from=composer-builder /var/www/html/resources/js/wayfinder ./resources/js/wayfinder

# Install dependencies and build the frontend
ENV WAYFINDER_COMMAND=true                  
# skip wayfinder
RUN pnpm install --frozen-lockfile
RUN pnpm run build

# --- STAGE 3: RUNTIME ---
FROM php:8.2-fpm AS runtime

WORKDIR /var/www/html

# Install Nginx, Supervisor, and required PHP extensions for runtime
RUN apt-get update && apt-get install -y \
    nginx supervisor \
    libpng-dev libonig-dev libxml2-dev libzip-dev \
    && docker-php-ext-install pdo pdo_mysql mbstring exif pcntl bcmath gd zip \
    && pecl install redis && docker-php-ext-enable redis \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Copy Laravel app and frontend build assets
COPY --from=composer-builder /var/www/html ./
COPY --from=frontend-builder /var/www/html/public/build ./public/build

# Remove nginx defaults before copying our config
RUN rm -f /etc/nginx/sites-enabled/default \
    && rm -f /etc/nginx/sites-available/default

# Copy Nginx and Supervisor configs
COPY docker/services/nginx/default.prod.conf /etc/nginx/conf.d/default.conf
COPY docker/services/nginx/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY docker/services/php/entrypoint.prod.sh /usr/local/bin/entrypoint.prod.sh

# Set permissions
RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.prod.sh && \
    chmod +x /usr/local/bin/entrypoint.prod.sh && \
    chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache && \
    chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

# Expose port 80 for Azure App Service
EXPOSE 80

# Define the entrypoint
ENTRYPOINT ["entrypoint.prod.sh"]
