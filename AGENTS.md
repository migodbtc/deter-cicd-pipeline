# AGENTS.md: AI Collaboration Guide

This document provides essential context for AI models interacting with this project. Adhering to these guidelines will ensure consistency and maintain code quality.

## 1. Project Overview & Purpose

* **Primary Goal:** Build and deploy a Laravel-based analytics web application to Azure using Dockerized delivery and GitHub Actions CI/CD, with an additional Python worker placeholder for future background processing.
* **Business Domain:** Web backend/platform engineering and cloud deployment (DevOps/IaC), with analytics-oriented application intent.

**Confidence:** High (from `README.md`, workflow files, and infrastructure definitions).

## 2. Core Technologies & Stack

* **Languages:**
  * PHP (required `^8.2`; CI also tests `8.4/8.5` in app-level workflow)
  * TypeScript/JavaScript (React + Vite frontend)
  * Python (worker placeholder only; currently no implemented runtime logic)
  * Bicep + ARM parameters JSON (Azure IaC)
  * YAML/Bash (CI/CD and environment scripts)
* **Frameworks & Runtimes:**
  * Laravel `^12.0`
  * React `^19`
  * Inertia.js (`@inertiajs/react`, `inertiajs/inertia-laravel`)
  * Vite `^7`
  * Tailwind CSS `^4`
  * Nginx + PHP-FPM + Supervisor in container runtime
* **Databases:**
  * MySQL 8 (local Docker and Azure Flexible Server)
  * Redis 7 (queue/cache/session support)
* **Key Libraries/Dependencies:**
  * Backend: `laravel/framework`, `laravel/fortify`, `laravel/wayfinder`, `laravel/tinker`
  * Frontend: React, Radix UI, ESLint, Prettier, TypeScript
* **Platforms:**
  * Local Docker (Linux containers)
  * Azure App Service (Linux containers)
  * Azure Container Registry, Azure Cache for Redis, Azure Database for MySQL Flexible Server, VNet + private DNS
  * CI runners: `ubuntu-latest`
* **Package Manager:**
  * PHP: Composer
  * Frontend: npm and pnpm are both used in project workflows/Docker stages
  * Cloud tooling: Azure CLI / GitHub Actions Azure actions

## 3. Architectural Patterns

* **Overall Architecture:**
  * Monolithic Laravel web app with React/Inertia frontend, packaged as a container for Azure App Service deployment.
  * Supporting platform resources (MySQL, Redis, ACR, networking) are provisioned via Bicep.
  * A second compute unit (`app/python`) exists as planned future worker service but is not yet implemented.
  * Reasoning: the repository separates application, containerization, and infrastructure concerns while deploying a single primary web service today.
* **Directory Structure Philosophy:**
  * `/app/web`: Primary Laravel application (backend, frontend assets, tests, app-level workflows).
  * `/app/python`: Placeholder for future queue/worker logic.
  * `/docker`: Dockerfiles, entrypoints, Nginx and Supervisor configs for local/prod container runtime.
  * `/infra`: Azure Bicep IaC and parameter mapping.
  * `/docs`: Developer notes, post-engineering reflections, and project context.
  * `/.github/workflows`: Root CI/CD pipeline for build/push/deploy to Azure.
* **Module Organization:**
  * Laravel PSR-4 module layout under `/app/web/app` (`Controllers`, `Models`, `Providers`, etc.).
  * Route registration via `/app/web/routes/*.php`.
  * Frontend modules under `/app/web/resources/js` with aliasing (`@/*` from `tsconfig.json`).
  * Infrastructure modules currently centered in a single `/infra/main.bicep` definition.

## 4. Coding Conventions & Style Guide

* **Formatting:**
  * `.editorconfig` enforces UTF-8, LF, spaces, and 4-space indentation (YAML 2-space override).
  * PHP style enforced by Pint (`laravel` preset).
  * Frontend style enforced by ESLint + Prettier (single quotes, semicolons, 4-space tab width; Tailwind class ordering plugin).
* **Naming Conventions:**
  * PHP classes: PascalCase (Laravel default).
  * PHP methods/variables: camelCase.
  * Routes/files: standard Laravel naming (`web.php`, `settings.php`, etc.).
  * Frontend follows common TS/React naming (component/type names in PascalCase, vars/functions in camelCase).
  * Environment keys are uppercase snake case.
* **API Design:**
  * **Style:** Conventional Laravel MVC + service/provider configuration with Inertia-driven server/client integration.
  * **Abstraction:** Laravel framework conventions hide low-level runtime concerns; environment-driven config for deploy-time portability.
  * **Extensibility:** Additions typically via Laravel service providers, routes/controllers, middleware, models, and queue workers.
  * **Trade-offs:** Prioritizes developer ergonomics and rapid delivery, with production hardening steps in provider and entrypoint scripts.
* **Common Patterns & Idioms:**
  * Framework-first conventions instead of custom architecture layers.
  * Container-first deployment with multi-stage Docker builds.
  * Config and secret injection via environment variables and GitHub secrets.
  * Production defaults tightened in app bootstrapping (e.g., HTTPS force in production, stricter password rules, destructive DB command protection).
* **Error Handling:**
  * Standard Laravel exception/validation flow and framework-driven HTTP responses.
  * Test suite (Pest) covers auth and feature behavior.
  * Operational startup errors fail early via entrypoint migrations/cache steps and container health checks.

## 5. Key Files & Entrypoints

* **Main Entrypoint:**
  * Web app runtime starts from container entrypoints:
    * Local: `/docker/services/php/entrypoint.sh`
    * Production: `/docker/services/php/entrypoint.prod.sh`
  * Laravel CLI entrypoint file: `/app/web/artisan`
* **Configuration:**
  * Root app/deployment config: `/azure.yaml`, `/docker-compose.yml`, `/infra/main.bicep`, `/infra/main.parameters.json`
  * Laravel config directory: `/app/web/config/*.php`
  * Style/tooling config: `/app/web/.editorconfig`, `/app/web/pint.json`, `/app/web/eslint.config.js`, `/app/web/tsconfig.json`, `/app/web/.prettierrc`
* **CI/CD Pipeline:**
  * Root deploy pipeline: `/.github/workflows/ci.yml`
  * App-level quality/test pipelines: `/app/web/.github/workflows/lint.yml`, `/app/web/.github/workflows/tests.yml`

## 6. Development & Testing Workflow

* **Local Development Environment:**
  * Expected prerequisites: Docker, Composer, Node/npm (pnpm used in Docker build), PHP toolchain compatible with Laravel requirements.
  * Typical local flow:
    1. Configure environment files (`.env`, `app/web/.env`) from provided examples.
    2. Run local stack using Docker Compose at repo root.
    3. Laravel app bootstraps with key generation/migrations through entrypoint script.
  * Composer also defines a `setup` script that installs dependencies, creates `.env`, generates app key, runs migration, and builds frontend assets.
* **Task Configuration:**
  * No Nimble tasks exist (non-Nim repository).
  * Primary task runners:
    * Composer scripts in `/app/web/composer.json`
    * npm scripts in `/app/web/package.json`
  * Common commands:
    * `composer setup`
    * `composer dev` / `composer dev:ssr`
    * `composer test`, `composer lint`, `composer lint:check`
    * `npm run dev`, `npm run build`, `npm run lint`, `npm run format`
* **Testing:**
  * Backend tests use Pest/Laravel test tooling (`./vendor/bin/pest`, `php artisan test`).
  * Frontend quality uses ESLint, Prettier checks, and TypeScript no-emit type check.
  * CI tests matrix includes multiple PHP versions in app-level workflow.
* **CI/CD Process:**
  * Root pipeline (`main` push/manual): logs into Azure + ACR, builds production image from `docker/services/php/app.prod.Dockerfile`, pushes tagged and `latest` images, then deploys to Azure Web App.
  * App-level lint/test pipelines run on pushes/PRs to selected branches and enforce formatting/lint/test gates.

## 7. Specific Instructions for AI Collaboration

* **Contribution Guidelines:**
  * No dedicated `CONTRIBUTING.md`/`DEVELOPMENT.md`/`TESTING.md` was found.
  * Inferred contribution expectations (high confidence):
    * Preserve layer separation (`app/`, `docker/`, `infra/`, `docs/`).
    * Keep production deployment behavior compatible with current CI workflow and Docker targets.
    * Respect existing format/lint/test scripts and make changes pass those checks.
* **Security:**
  * Never commit secrets (`.env`, Azure credentials, registry passwords).
  * Prefer GitHub Secrets and secure IaC parameters for sensitive values.
  * Keep production safeguards intact (HTTPS forcing, restrictive password defaults, destructive command protections).
* **Dependencies:**
  * Backend dependencies: update `/app/web/composer.json` and lockfile with Composer.
  * Frontend dependencies: update `/app/web/package.json` and lockfiles consistently; be aware project uses both npm and pnpm workflows.
  * Infrastructure dependencies/services: keep `/infra/main.bicep` and CI/deployment references aligned.
* **Commit Messages:**
  * Inferred from recent history: messages are descriptive and task-focused but not strict Conventional Commits.
  * Recommended when contributing: use concise imperative summaries, optionally with scope prefixes (e.g., `ci:`, `infra:`, `docker:`, `app:`) to improve traceability.

## Notes For Human Maintainers

* If this repository is intended to become a Nim project, add explicit Nim project artifacts (`*.nimble`, `nimble.lock`, `nim.cfg`/`config.nims`, Nim source tree) and update this guide accordingly.
* Add formal collaboration docs (`CONTRIBUTING.md`, `DEVELOPMENT.md`, `TESTING.md`) to reduce inference and increase confidence for future AI assistance.
