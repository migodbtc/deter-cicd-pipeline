# 🚀 Deter: A Cloud-Native Laravel Analytics Application and CI/CD Deployment Pipeline Using Docker, GitHub Actions, Bicep IaC, and Azure Services for Data Automation & Analytics

![Code Architecture](docs/img/CODEARCHITECTURE.png)
*Note: if you want to zoom in on the full image, the image can be found in `docs/img/CODEARCHITECTURE.png`*

## 📖 Introductory Preface

This is the second iteration of this project. I had to do a hard reset after running into irreversible changes from letting AI modify my code for too long. Thankfully, I had only made a little progress at that point, mostly experiments while learning Laravel, GitHub, and Azure pipelines.

I made this because I know I am not stopping until I can, at the very least, deploy the Laravel app to the cloud. This project is for personal skill-building, the kind of morbid curiosity that keeps me up at night, and my responsibility to help drive the Azure Department during my internship at Rakso CT.

## 📂 Repo Structure

I usually have main folders I tried and tested and found that I am comfortable with using: `app/`, `docker/`, `infra/` (formerly `azure/`), and `.github/`.

* **`.github/`** (CI/CD Layer): Contains GitHub Actions workflows representing our CI/CD pipeline. This layer is responsible for automating tasks such as code analysis, running tests, building Docker images, and deploying resources to Azure. Additionally, the layer also is responsible for securely storing sensitive information like Azure credentials, database connection strings, and API keys, along with YAML files defining the CI/CD processes for building, testing, and deploying the application.

* **`app/`** (App Layer): Contains the things that need to be deployed straight from the development environment. When I wrote this, basically a newfound Laravel application along with a Python worker service (nothing important inside tbh) were the two things inside the `app/` folder. The priority is to try to deploy Laravel first (since the application takes priority before the worker task, ofc).

* **`docker/`** (Container Orchestration Layer): Contains local development and orchestration tools involving Docker (absolutely no one saw that, I know), including docker images, `.dockerignore` files, single or multistage builds, local `docker-compose.yml`, etc. The point is that I am able to create images so that I can push them into the Azure resource group on the Azure cloud.

* **`infra/`** (Infrastructure Layer, formerly `azure/`): An experimental-ish folder because I want to document the step-by-step process on what the development of the cloud was like. I say this because I'd like to also go back on the previous actions, like an audit, and arrange them in a way that would be easier to record. Currently populated with Bicep (IaC) code for provisioning and the experimental Azure pipeline definitions under `.azure/*.yml`.

## 🛠️ Technologies & Tools

**App Layer:**
* PHP 8.2+ & Laravel 12.0 (Backend Framework)
* TypeScript, React 19, Inertia.js, Vite 7 (Frontend Stack)
* Tailwind CSS 4 (Styling)

**Data Layer:**
* MySQL 8 (Primary Database)
* Redis 7 (Queue, Cache, and Session Support)

**Container Layer:**
* Docker & Docker Compose (Containerization)
* Nginx, PHP-FPM, & Supervisor (Application Runtime)

**Infrastructure / Cloud Layer:**
* Azure App Service (Compute) 
* Azure Container Registry (ACR)
* Azure Database for MySQL Flexible Server
* Azure Cache for Redis
* Azure Virtual Network
* Bicep & ARM Parameters (Infrastructure as Code)

**Github:**
* GitHub Actions 
* GitHub Workflows 
* GitHub Secrets

## ✨ Features of the Repository

* **Monolithic Architecture:** Laravel web application paired with a modern React/Inertia frontend.
* **Fully Containerized Environment:** Multi-stage Docker builds separating local development environments from hardened production runtime containers.
* **Automated CI/CD Workflows:** GitHub Actions pipelines that handle style formatting, Pest testing, Docker container builds, registry pushing, and web app deployments.
* **Infrastructure as Code (IaC):** Azure Bicep setups that quickly spin up necessary resource groups, networking, services, and policies in Azure.

## ⚙️ Installation

### 🐳 Local Development Setup

To set up the project locally for development:

1. **Prerequisites:** Ensure you have [Docker](https://www.docker.com/), [Composer](https://getcomposer.org/), and Node.js (with `npm`/`pnpm`) installed.
2. **Clone the repository:**
   ```bash
   git clone https://github.com/migodbtc/deter-cicd-pipeline.git
   cd untitled-rad-azure-cicd
   ```
3. **Environment Setup:** Configure the root `.env` and `app/web/.env` files based on the `.env.example` templates provided.
4. **Boot up Docker:**
   ```bash
   docker-compose up -d
   ```
5. **Initial Setup via Composer:**
   Use the predefined setup script to install dependencies, generate keys, and run migrations:
   ```bash
   cd app/web
   composer setup
   ```

### ☁️ Cloud Infrastructure Setup (Azure)

1. **Azure CLI Login:**
   ```bash
   az login
   az account set --subscription "<YOUR_SUBSCRIPTION_ID>"
   ```

2. **Provision Resources via Bicep:**
   Navigate to the `infra/` directory and deploy the main Bicep template to provision App Service, ACR, MySQL, and Redis:
   ```bash
   cd infra
   az deployment sub create --location <REGION> --template-file main.bicep --parameters main.parameters.json
   ```
   *Note: Update `main.parameters.json` with your desired resource names and configuration before running.*

### 🔐 GitHub Repository Configuration

1. **Secrets Configuration:**
   Go to **Settings > Secrets and variables > Actions** and add the following:
   * `AZURE_ID`: Project specific client ID.
   * `AZURE_SUBSCRIPTION_ID`: Your Azure Subscription ID.
   * `AZURE_TENANT_ID`: Your Azure Tenant ID.
   * `ACR_LOGIN_SERVER`: The login server URL of your Azure Container Registry (e.g., `myregistry.azurecr.io`).
   
   *Tip: Use OIDC (OpenID Connect) for secure, passwordless authentication instead of long-lived credentials.*

2. **Environment Variables:**
   Ensure your GitHub workflows references the correct environment variables for resource group names and app names if they aren't dynamically retrieved.

## 💻 Usage

* **Local Development Server:** Accessible locally via `http://localhost`.
* **Frontend Hot Reloading:** Working inside `app/web/`, run `npm run dev` or `composer dev` to compile assets via Vite.
* **Testing:** Run backend feature/unit tests using Pest with `./vendor/bin/pest` or `composer test`.
* **Linting & Formatting:** Ensure code standards with `composer lint` for PHP (via Pint) and `npm run lint` for the React frontend.

## 🙏 Credits

**Tech with Muk**: He was mainly the guy I studied and I understood that I had been approaching pipeline design wrong, so I wanted to reset and do things right. I thought if he can do it in around 30 mins to an hour, maybe I could do it too, even if it takes double, or even triple the time he did.

## ⚠️ Known Issues



