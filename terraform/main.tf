resource "docker_network" "ecommerce" {
  name   = "${var.project_name}-${var.environment}-network"
  driver = "bridge"
}

resource "docker_volume" "postgres" {
  name = "${var.project_name}-${var.environment}-postgres"
}

resource "docker_volume" "minio" {
  name = "${var.project_name}-${var.environment}-minio"
}
