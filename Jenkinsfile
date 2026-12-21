pipeline {
    agent any

    options {
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    parameters {
        booleanParam(
            name: 'PUSH_PUBLIC_FRONTEND',
            defaultValue: false,
            description: 'Enable only if authorized to publish frontend publicly'
        )
    }

    stages {

        stage('Git Checkout') {
            steps {
                git branch: 'devops',
                    credentialsId: 'github-credentials',
                    url: 'https://github.com/ShubhMohare/ai-ecommerce-devops.git'
            }
        }

        stage('Environment Check') {
            steps {
                sh 'bash scripts/setup.sh'
            }
        }

        stage('Docker Compose Validation and Build') {
            steps {
                withCredentials([
                    file(credentialsId: 'ecommerce-root-env', variable: 'ROOT_ENV'),
                    file(credentialsId: 'ecommerce-backend-env', variable: 'BACKEND_ENV'),
                    file(credentialsId: 'ecommerce-frontend-env', variable: 'FRONTEND_ENV')
                ]) {
                    sh '''
                        set -eu
                        umask 077

                        trap 'rm -f .env backend/.env frontend/.env' EXIT

                        cp "$ROOT_ENV" .env
                        cp "$BACKEND_ENV" backend/.env
                        cp "$FRONTEND_ENV" frontend/.env

                        docker compose config --quiet
                        docker compose build
                    '''
                }
            }
        }

        stage('Frontend Build Verification') {
            steps {
                sh '''
                    docker run --rm \
                      ai-ecommerce-devops-pipeline-frontend:latest \
                      npm run build
                '''
            }
        }

        stage('Trivy Security Scanning') {
            steps {
                sh '''
                    set -eu

                    for IMAGE in frontend backend
                    do
                        docker run --rm \
                          -v /var/run/docker.sock:/var/run/docker.sock \
                          -v trivy-cache:/root/.cache/ \
                          aquasec/trivy:0.77.0 image \
                          --scanners vuln \
                          --severity HIGH,CRITICAL \
                          --exit-code 0 \
                          ai-ecommerce-devops-pipeline-$IMAGE:latest
                    done
                '''
            }
        }

        stage('Secret Security Scanning') {
            steps {
                sh '''
                    set -eu
                    umask 077

                    REPORT=$(mktemp)
                    trap 'rm -f "$REPORT"' EXIT

                    for IMAGE in frontend backend
                    do
                        docker run --rm \
                          -v /var/run/docker.sock:/var/run/docker.sock \
                          -v trivy-cache:/root/.cache/ \
                          aquasec/trivy:0.77.0 image \
                          --scanners secret \
                          --format json \
                          --exit-code 1 \
                          ai-ecommerce-devops-pipeline-$IMAGE:latest \
                          > "$REPORT"

                        echo "$IMAGE secret scan passed!"
                    done
                '''
            }
        }

        stage('Docker Image Tagging') {
            steps {
                sh '''
                    docker tag \
                      ai-ecommerce-devops-pipeline-frontend:latest \
                      shubhmohare/ai-ecommerce-frontend:${BUILD_NUMBER}

                    docker tag \
                      ai-ecommerce-devops-pipeline-backend:latest \
                      shubhmohare/ai-ecommerce-backend:${BUILD_NUMBER}
                '''
            }
        }

        stage('Docker Hub Authentication and Push') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_TOKEN'
                    )
                ]) {
                    sh '''
                        set -eu
                        set +x

                        DOCKER_CONFIG=$(mktemp -d)
                        export DOCKER_CONFIG
                        trap 'rm -rf "$DOCKER_CONFIG"' EXIT

                        printf '%s' "$DOCKER_TOKEN" | docker login \
                          -u "$DOCKER_USER" --password-stdin

                        if [ "${PUSH_PUBLIC_FRONTEND:-false}" = "true" ]; then
                            docker push \
                              shubhmohare/ai-ecommerce-frontend:${BUILD_NUMBER}
                        else
                            echo "Public frontend push skipped."
                        fi

                        docker push \
                          shubhmohare/ai-ecommerce-backend:${BUILD_NUMBER}

                        docker logout
                    '''
                }
            }
        }

        stage('Automated Deployment and Health Check') {
            steps {
                withCredentials([
                    file(credentialsId: 'ecommerce-root-env', variable: 'ROOT_ENV'),
                    file(credentialsId: 'ecommerce-backend-env', variable: 'BACKEND_ENV'),
                    file(credentialsId: 'ecommerce-frontend-env', variable: 'FRONTEND_ENV')
                ]) {
                    sh '''
                        set -eu
                        umask 077

                        trap 'rm -f .env backend/.env frontend/.env' EXIT

                        cp "$ROOT_ENV" .env
                        cp "$BACKEND_ENV" backend/.env
                        cp "$FRONTEND_ENV" frontend/.env

                        export IMAGE_TAG="${BUILD_NUMBER}"

                        echo "Deploying application..."
                        bash scripts/deploy.sh

                        echo "Verifying deployment..."
                        bash scripts/health-check.sh
                    '''
                }
            }
        }

        stage('AWS Cloud Deployment') {
            steps {
                withCredentials([
                    sshUserPrivateKey(
                        credentialsId: 'aws-ec2-ssh',
                        keyFileVariable: 'SSH_KEY',
                        usernameVariable: 'SSH_USER'
                    )
                ]) {
                    sh '''
                        set -eu

                        bash -o pipefail -c '
                            docker save                               shubhmohare/ai-ecommerce-frontend:${BUILD_NUMBER}                               shubhmohare/ai-ecommerce-backend:${BUILD_NUMBER}                             | gzip | ssh -i "$SSH_KEY"                               -o StrictHostKeyChecking=yes                               "$SSH_USER@32.236.50.62"                               "gunzip | sudo docker load"
                        '

                        ansible-playbook                           -i ansible/aws-inventory.ini                           ansible/aws-deploy.yml                           -e "ansible_ssh_private_key_file=$SSH_KEY"                           -e "image_tag=${BUILD_NUMBER}"
                    '''
                }
            }
        }

    }

    post {
        success {
            echo 'CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'CI/CD pipeline failed. Check console output.'
        }
    }
}
