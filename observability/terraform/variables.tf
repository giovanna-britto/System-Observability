variable "datadog_api_key" {
  type      = string
  sensitive = true
}

variable "datadog_app_key" {
  type      = string
  sensitive = true
}

variable "service_name" {
  type    = string
  default = "observability-lab-api"
}

variable "env" {
  type    = string
  default = "staging"
}

variable "base_url" {
  type    = string
  default = "https://pods-datadog-e1e94a0d816b.herokuapp.com"
}

variable "slack_handle" {
  type    = string
  default = "@slack-observability"
}
