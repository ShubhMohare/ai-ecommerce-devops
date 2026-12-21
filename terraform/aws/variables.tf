variable "instance_type" {
  type    = string
  default = "m7i-flex.large"
}

variable "key_name" {
  type    = string
  default = "ecommerce-key"
}

variable "allowed_ssh_cidr" {
  description = "Trusted public IP address with /32"
  type        = string
}
