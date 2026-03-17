#!/bin/bash
# Header            Setup the contributor role for the GitHub Action Workflows (CI/CD)
# Subheader         Run this ONCE before deploying. Not part of CI/CD pipeline.
# Description       This script is made to be ran once in order to create the contributor role
#                   To be honest, I don't even need to make a script like this because
#                   It's supposed to be a one-time thing but I am documenting each step on the way
#                   For both recall and review.

# Generate contibutor role 
az ad sp create-for-rbac \
  --name "deter-contributor" \
  --role Contributor \
  --scopes "/subscriptions/<subscription-id>/resourceGroups/<resource-group-name>" \
  --json-auth