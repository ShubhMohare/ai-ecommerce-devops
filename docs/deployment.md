
# Deployment Guide

## Project
AI-Powered E-Commerce DevOps & Cloud-Native Delivery Platform

## Prerequisites

- Linux / WSL Ubuntu
- Git
- Docker and Docker Compose
- Jenkins
- Terraform
- Ansible
- Kubernetes and Minikube
- Helm

## 1. Clone the Repository

```bash
git clone -b devops https://github.com/ShubhMohare/ai-ecommerce-devops.git
cd ai-ecommerce-devops
```

## 2. Environment Configuration

Create the required environment files:

- .env
- backend/.env
- frontend/.env

Configure database credentials, MinIO credentials,
application secrets and frontend/backend endpoints.

Never commit sensitive environment files to GitHub.

## 3. Docker Compose Deployment

```bash
docker compose up -d --build
docker compose ps
```

Initialize the database:

```bash
docker compose exec backend uv run alembic upgrade heads
```

Application endpoints:

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- Backend health: http://localhost:8000/health
- MinIO console: http://localhost:9001

## 4. Jenkins CI/CD

Configure the Jenkins pipeline using the repository Jenkinsfile
and the devops branch.

Required Jenkins credentials:

- github-credentials
- dockerhub-creds
- ecommerce-root-env
- ecommerce-backend-env
- ecommerce-frontend-env

The pipeline builds, validates, scans, publishes and deploys
application images using Docker Compose.

## 5. Terraform Infrastructure

```bash
cd terraform
terraform init
terraform validate
terraform plan
```

Review the plan before applying changes.

## 6. Ansible Configuration

From the repository root:

```bash
cd ansible
ansible all -i inventory.ini -m ping
ansible-playbook -i inventory.ini playbook.yml --ask-become-pass
```

## 7. Kubernetes Deployment

From the repository root:

```bash
minikube start --driver=docker

kubectl apply -f kubernetes/namespace.yaml

kubectl create secret generic ecommerce-db-secret \
  --from-env-file=.env -n ecommerce

kubectl create secret generic ecommerce-backend-secret \
  --from-env-file=backend/.env -n ecommerce

minikube image load shubhmohare/ai-ecommerce-frontend:14
minikube image load shubhmohare/ai-ecommerce-backend:14

kubectl apply -f kubernetes/configmap.yaml
kubectl apply -f kubernetes/postgres.yaml
kubectl apply -f kubernetes/minio.yaml
kubectl apply -f kubernetes/backend.yaml
kubectl apply -f kubernetes/frontend.yaml

kubectl get pods -n ecommerce
```

The application images must already be available locally.
Authenticate with Docker Hub when accessing private images.

After the backend and database are ready:

```bash
kubectl exec -n ecommerce deployment/backend -- \
  uv run alembic upgrade heads
```

Enable Ingress:

```bash
minikube addons enable ingress
kubectl apply -f kubernetes/ingress.yaml
```

## 8. Helm Deployment

For a fresh deployment with the namespace, secrets and
application images already prepared:

```bash
helm upgrade --install ecommerce helm/ecommerce \
  -n ecommerce --create-namespace
```

Verify:

```bash
helm list -n ecommerce
kubectl get pods,svc,pvc,ingress -n ecommerce
```

Existing manually created resources may require Helm
ownership migration before installation.

## 9. Monitoring

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

helm upgrade --install prometheus \
  prometheus-community/prometheus \
  -n monitoring --create-namespace \
  -f monitoring/prometheus/values.yaml

helm upgrade --install grafana grafana/grafana \
  -n monitoring \
  -f monitoring/grafana/values.yaml
```

Grafana dashboard configuration:

monitoring/grafana/dashboard.json

Grafana runtime verification remains pending.

## 10. Centralized Logging

When sufficient system resources are available:

```bash
cd logging/elk
docker compose up -d
```

Kibana: http://localhost:5601

The ELK configuration is prepared for local development.
Runtime validation and live log collection remain pending.

## 11. Incident Analysis

From the repository root:

```bash
cd ai/incident-analysis
python3 incident_analyzer.py ../../logging/elk/logs/sample.log
```

The script generates incident_report.json.

## 12. Cloud Deployment

AWS Terraform configuration is available in terraform/aws.

Cloud infrastructure provisioning, application deployment
and CI/CD integration remain pending.

AWS resources may incur charges.
