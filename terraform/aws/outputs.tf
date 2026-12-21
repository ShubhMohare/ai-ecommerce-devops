output "instance_id" {
  value = aws_instance.ecommerce.id
}

output "public_ip" {
  value = aws_instance.ecommerce.public_ip
}

output "public_dns" {
  value = aws_instance.ecommerce.public_dns
}
