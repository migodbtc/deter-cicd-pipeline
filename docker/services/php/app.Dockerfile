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
COPY app/web .

# Copy the .env file
COPY app/web/.env /var/www/html/.env

# Cache directories
RUN mkdir -p /var/www/html/bootstrap/cache
RUN mkdir -p /var/www/html/storage/framework/cache /var/www/html/storage/framework/views

# Install composer dependencies
RUN composer install --no-dev --no-interaction --prefer-dist

# Run wayfinder:generate here
RUN php artisan wayfinder:generate --with-form

# --- STAGE 2: REACT/VITE ---
FROM node:22.22-alpine AS frontend-builder

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /var/www/html

# Copy package manifests first for better layer caching, then source
COPY app/web/package.json app/web/pnpm-lock.yaml app/web/pnpm-workspace.yaml ./ 
COPY app/web/vite.config.ts ./ 
COPY app/web/resources ./resources

# Copy wayfinder-generated TS files from PHP stage
COPY --from=composer-builder /var/www/html/resources/js/routes ./resources/js/routes
COPY --from=composer-builder /var/www/html/resources/js/actions ./resources/js/actions
COPY --from=composer-builder /var/www/html/resources/js/wayfinder ./resources/js/wayfinder

# Install dependencies and build the frontend
ENV WAYFINDER_COMMAND=true
RUN pnpm install --frozen-lockfile
RUN pnpm run build

# --- STAGE 3: RUNTIME ---
FROM composer-builder AS runtime

WORKDIR /var/www/html

COPY app/python /var/www/python

# Install nginx, supervisor, and required PHP extensions for runtime
RUN apt-get update && apt-get install -y \
    nginx supervisor python3 python3-venv libgomp1 \
    libpng-dev libonig-dev libxml2-dev libzip-dev \
    && docker-php-ext-install pdo pdo_mysql mbstring exif pcntl bcmath gd zip \
    && pecl install redis && docker-php-ext-enable redis \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/python-worker \
    && /opt/python-worker/bin/pip install --no-cache-dir --upgrade pip \
    && /opt/python-worker/bin/pip install --no-cache-dir -r /var/www/python/requirements.txt

ENV PYTHON_BIN=/opt/python-worker/bin/python
ENV PYTHON_WORKER_SCRIPT=/var/www/python/main.py

# Copy frontend build assets
COPY --from=frontend-builder /var/www/html/public/build /var/www/html/public/build

# Copy Nginx and Supervisor configs
COPY docker/services/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY docker/services/nginx/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY docker/services/php/entrypoint.sh /usr/local/bin/entrypoint.sh

# Add cache folders & setup permissions
RUN mkdir -p /var/www/html/storage/framework/views /var/www/html/storage/framework/cache /var/www/html/storage/framework/sessions /var/www/html/storage/logs && \
    chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/ && \
    chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 80
ENTRYPOINT ["entrypoint.sh"]