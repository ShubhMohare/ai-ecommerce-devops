output "network_name" {
  value = docker_network.ecommerce.name
}

output "postgres_volume" {
  value = docker_volume.postgres.name
}

output "minio_volume" {
  value = docker_volume.minio.name
}
