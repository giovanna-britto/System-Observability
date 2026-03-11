provider "datadog" {
  api_key = var.datadog_api_key
  app_key = var.datadog_app_key
}

locals {
  tags = [
    "service:${var.service_name}",
    "env:${var.env}",
    "lab:observability"
  ]
}

resource "datadog_dashboard_json" "apm_traces_focused" {
  dashboard = templatefile("${path.module}/dashboards/apm-traces-focused.json.tftpl", {
    service_name = var.service_name
    env_name     = var.env
  })
}

resource "datadog_monitor" "error_rate" {
  name    = "[${var.env}] ${var.service_name} - High Error Rate"
  type    = "query alert"
  message = "Taxa de erro acima do limite. Verifique APM Traces e Logs."

  query = "avg(last_5m):(sum:trace.express.request.errors{service:${var.service_name},env:${var.env}} / sum:trace.express.request.hits{service:${var.service_name},env:${var.env}}) * 100 > 5"

  monitor_thresholds {
    critical = 5
    warning  = 3
  }

  notify_no_data    = false
  renotify_interval = 15
  include_tags      = true
  tags              = local.tags
}

resource "datadog_monitor" "latency_p95" {
  name    = "[${var.env}] ${var.service_name} - High p95 Latency"
  type    = "query alert"
  message = "p95 de latencia acima de 800ms."

  query = "avg(last_5m):p95:trace.express.request{service:${var.service_name},env:${var.env}} > 0.8"

  monitor_thresholds {
    critical = 0.8
    warning  = 0.6
  }

  notify_no_data    = false
  renotify_interval = 15
  include_tags      = true
  tags              = local.tags
}

resource "datadog_monitor" "no_traffic" {
  name    = "[${var.env}] ${var.service_name} - No Traffic"
  type    = "query alert"
  message = "Trabalho sem trafego suficiente nos ultimos 10 minutos."

  query = "sum(last_10m):sum:trace.express.request.hits{service:${var.service_name},env:${var.env}} < 10"

  monitor_thresholds {
    critical = 10
  }

  notify_no_data    = false
  renotify_interval = 30
  include_tags      = true
  tags              = local.tags
}

resource "datadog_synthetics_test" "health_check" {
  type    = "api"
  subtype = "http"
  name    = "[${var.env}] ${var.service_name} - Health"
  message = "Health check falhou"

  locations = ["aws:us-east-1"]
  status    = "live"
  tags      = local.tags

  request_definition {
    method = "GET"
    url    = "${var.base_url}/health"
  }

  assertion {
    type     = "statusCode"
    operator = "is"
    target   = "200"
  }

  assertion {
    type     = "body"
    operator = "contains"
    target   = "ok"
  }

  options_list {
    tick_every           = 60
    min_failure_duration = 0
    min_location_failed  = 1
    follow_redirects     = true
  }
}
