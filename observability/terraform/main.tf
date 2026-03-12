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

  notify_suffix = "${var.slack_handle}\nservice:${var.service_name}\nenv:${var.env}"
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
  message = "Taxa de erro acima do limite. Verifique APM Traces e Logs.\n\n${local.notify_suffix}"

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
  message = "p95 de latencia acima de 800ms.\n\n${local.notify_suffix}"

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
  message = "Trabalho sem trafego suficiente nos ultimos 10 minutos.\n\n${local.notify_suffix}"

  query = "sum(last_10m):sum:trace.express.request.hits{service:${var.service_name},env:${var.env}} < 10"

  monitor_thresholds {
    critical = 10
  }

  notify_no_data    = false
  renotify_interval = 30
  include_tags      = true
  tags              = local.tags
}

resource "datadog_monitor" "transaction_error_rate" {
  name    = "[${var.env}] ${var.service_name} - Transaction Error Rate High"
  type    = "log alert"
  message = "Volume de erro alto em POST /transaction.\n\n${local.notify_suffix}"

  query = "logs(\"service:${var.service_name} env:${var.env} @route:/transaction @message:request.error\").index(\"*\").rollup(\"count\").last(\"5m\") > 8"

  monitor_thresholds {
    critical = 8
    warning  = 5
  }

  notify_no_data    = false
  renotify_interval = 15
  include_tags      = true
  tags              = concat(local.tags, ["route:/transaction", "alert_type:error_rate"])
}

resource "datadog_monitor" "swap_quote_error_rate" {
  name    = "[${var.env}] ${var.service_name} - Swap Quote Error Rate High"
  type    = "log alert"
  message = "Volume de erro alto em POST /swap-quote.\n\n${local.notify_suffix}"

  query = "logs(\"service:${var.service_name} env:${var.env} @route:/swap-quote @message:request.error\").index(\"*\").rollup(\"count\").last(\"5m\") > 8"

  monitor_thresholds {
    critical = 8
    warning  = 5
  }

  notify_no_data    = false
  renotify_interval = 15
  include_tags      = true
  tags              = concat(local.tags, ["route:/swap-quote", "alert_type:error_rate"])
}

resource "datadog_monitor" "quote_error_rate" {
  name    = "[${var.env}] ${var.service_name} - Quote Error Rate High"
  type    = "log alert"
  message = "Volume de erro alto em GET /quote.\n\n${local.notify_suffix}"

  query = "logs(\"service:${var.service_name} env:${var.env} @route:/quote @message:request.error\").index(\"*\").rollup(\"count\").last(\"5m\") > 8"

  monitor_thresholds {
    critical = 8
    warning  = 5
  }

  notify_no_data    = false
  renotify_interval = 15
  include_tags      = true
  tags              = concat(local.tags, ["route:/quote", "alert_type:error_rate"])
}

resource "datadog_monitor" "server_error_5xx" {
  name    = "[${var.env}] ${var.service_name} - 5xx Spike"
  type    = "query alert"
  message = "Pico de erros 5xx detectado.\n\n${local.notify_suffix}"

  query = "sum(last_5m):sum:trace.express.request.errors{service:${var.service_name},env:${var.env},http.status_code:5*} > 10"

  monitor_thresholds {
    critical = 10
    warning  = 5
  }

  notify_no_data    = false
  renotify_interval = 15
  include_tags      = true
  tags              = concat(local.tags, ["alert_type:http_5xx"])
}

resource "datadog_monitor" "client_error_4xx" {
  name    = "[${var.env}] ${var.service_name} - 4xx Spike"
  type    = "query alert"
  message = "Pico de erros 4xx detectado.\n\n${local.notify_suffix}"

  query = "sum(last_5m):sum:trace.express.request.hits{service:${var.service_name},env:${var.env},http.status_code:4*} > 60"

  monitor_thresholds {
    critical = 60
    warning  = 30
  }

  notify_no_data    = false
  renotify_interval = 15
  include_tags      = true
  tags              = concat(local.tags, ["alert_type:http_4xx"])
}

resource "datadog_monitor" "transaction_latency_p95" {
  name    = "[${var.env}] ${var.service_name} - Transaction p95 Latency High"
  type    = "log alert"
  message = "Latencia media alta para POST /transaction.\n\n${local.notify_suffix}"

  query = "logs(\"service:${var.service_name} env:${var.env} @route:/transaction @duration_ms:*\").index(\"*\").rollup(\"avg\",\"@duration_ms\").last(\"5m\") > 1200"

  monitor_thresholds {
    critical = 1200
    warning  = 900
  }

  notify_no_data    = false
  renotify_interval = 15
  include_tags      = true
  tags              = concat(local.tags, ["route:/transaction", "alert_type:latency"])
}

resource "datadog_monitor" "swap_quote_latency_p95" {
  name    = "[${var.env}] ${var.service_name} - Swap Quote p95 Latency High"
  type    = "log alert"
  message = "Latencia media alta para POST /swap-quote.\n\n${local.notify_suffix}"

  query = "logs(\"service:${var.service_name} env:${var.env} @route:/swap-quote @duration_ms:*\").index(\"*\").rollup(\"avg\",\"@duration_ms\").last(\"5m\") > 1000"

  monitor_thresholds {
    critical = 1000
    warning  = 800
  }

  notify_no_data    = false
  renotify_interval = 15
  include_tags      = true
  tags              = concat(local.tags, ["route:/swap-quote", "alert_type:latency"])
}

resource "datadog_monitor" "quote_latency_p95" {
  name    = "[${var.env}] ${var.service_name} - Quote p95 Latency High"
  type    = "log alert"
  message = "Latencia media alta para GET /quote.\n\n${local.notify_suffix}"

  query = "logs(\"service:${var.service_name} env:${var.env} @route:/quote @duration_ms:*\").index(\"*\").rollup(\"avg\",\"@duration_ms\").last(\"5m\") > 600"

  monitor_thresholds {
    critical = 600
    warning  = 400
  }

  notify_no_data    = false
  renotify_interval = 15
  include_tags      = true
  tags              = concat(local.tags, ["route:/quote", "alert_type:latency"])
}

resource "datadog_monitor" "http_4xx_each_group" {
  name    = "[${var.env}] ${var.service_name} - 4xx Each Route/Status"
  type    = "log alert"
  message = "Erro 4xx detectado por rota/status.\n\n${local.notify_suffix}"

  query = "logs(\"service:${var.service_name} env:production @status_code:[400 TO 499] @route:*\").index(\"*\").rollup(\"count\").by(\"@status_code,@route\").last(\"1m\") > 0"

  monitor_thresholds {
    critical = 0
  }

  enable_logs_sample = true
  notify_no_data     = false
  include_tags       = true
  tags               = concat(local.tags, ["alert_type:log_4xx", "group_by:status_route"])
}

resource "datadog_monitor" "http_5xx_each_group" {
  name    = "[${var.env}] ${var.service_name} - 5xx Each Route/Status"
  type    = "log alert"
  message = "Erro 5xx detectado por rota/status.\n\n${local.notify_suffix}"

  query = "logs(\"service:${var.service_name} env:production @status_code:[500 TO 599] @route:*\").index(\"*\").rollup(\"count\").by(\"@status_code,@route\").last(\"1m\") > 0"

  monitor_thresholds {
    critical = 0
  }

  enable_logs_sample = true
  notify_no_data     = false
  include_tags       = true
  tags               = concat(local.tags, ["alert_type:log_5xx", "group_by:status_route"])
}

resource "datadog_monitor" "error_each_request" {
  name    = "[${var.env}] ${var.service_name} - Each Error Notification"
  type    = "log alert"
  message = <<EOT
Erro individual detectado.

request_id: {{log.attributes.request_id}}
route: {{log.attributes.route}}
status_code: {{log.attributes.status_code}}
customer_id: {{log.attributes.customer_id}}
customer_stage: {{log.attributes.customer_stage}}
error_message: {{log.attributes.error_message}}
raw_message: {{log.message}}

${local.notify_suffix}
EOT

  query = "logs(\"service:${var.service_name} env:production @message:request.error @request_id:*\").index(\"*\").rollup(\"count\").by(\"@request_id\").last(\"1m\") > 0"

  monitor_thresholds {
    critical = 0
  }

  enable_logs_sample = true
  notify_no_data     = false
  include_tags       = true
  new_group_delay    = 0
  tags               = concat(local.tags, ["alert_type:per_error", "group_by:request_id"])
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
