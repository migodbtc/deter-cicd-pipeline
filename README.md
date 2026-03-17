Introductory Preface

this is my second iteration of a project because i hard resetted due to irreversible changes after letting AI modify my code for too long. thank god i barely even had progress there other than experimenting for learning laravel/github/azure pipelines. 

i made this because i know i am not stopping my ass until i get to the point where i AT THE VERY LEAST deploy the laravel into the cloud for both personal skill building, morbid curiosity that keeps me up at night, and the responsibility of driving the Azure Department in my internship at Rakso CT

Repo structure

I usually have three main folders I tried and tested and found that I am comfortable with using: app/, azure/, and docker/

App folder, or I'd like to call the app layer, contains the things that need to be deployed straight from the development environment. When I wrote this, basically a newfound laravel applciation along with a python worker service (nothing important inside tbh) were the two things inside the app/ folder. The priority is to try to deploy Laravel first (since the application takes priority before the worker task, ofc)

Docker folder contains a local development and orchestration tools involving Docker (absolutely no one saw that, I know), including docker images, dockerignores, single or multistage builds, local docker-compose, etc. The point is that I am able to create images so that I can push them into the azure resource group on the azure cloud

Azure folder is an experimental-ish folder because I want to document the step by step process on what was the development of the cloud like. I say this because I'd like to also go back on the previous actions, like an audit, and arrange them in a way that would be easier to record. 

> **⚠️ Experimental: `infra/` and `.azure/*.yml`**
> The Bicep IaC code under `infra/` and the Azure pipeline definitions under `.azure/*.yml` are experimental. I am actively figuring out how to properly structure and author Bicep code for infrastructure management in code — expect things here to be incomplete, broken, or subject to large changes without notice.

Special thanks to

Tech with Muk, he was mainly the guy I studied and I understood that I had been approaching pipeline design wrong, so I wanted to reset and do things right. I thought if he can do it around 30 mins to an hour, maybe I could do it too, even if it takes double, or even triple the time he did. 

