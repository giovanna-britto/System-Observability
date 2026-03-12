output "dashboard_id" {
  value = datadog_dashboard_json.apm_traces_focused.id
}

output "monitor_ids" {
  value = {
    error_rate              = datadog_monitor.error_rate.id
    latency_p95             = datadog_monitor.latency_p95.id
    no_traffic              = datadog_monitor.no_traffic.id
    transaction_error_rate  = datadog_monitor.transaction_error_rate.id
    swap_quote_error_rate   = datadog_monitor.swap_quote_error_rate.id
    quote_error_rate        = datadog_monitor.quote_error_rate.id
    server_error_5xx        = datadog_monitor.server_error_5xx.id
    client_error_4xx        = datadog_monitor.client_error_4xx.id
    transaction_latency_p95 = datadog_monitor.transaction_latency_p95.id
    swap_quote_latency_p95  = datadog_monitor.swap_quote_latency_p95.id
    quote_latency_p95       = datadog_monitor.quote_latency_p95.id
    http_4xx_each_group     = datadog_monitor.http_4xx_each_group.id
    http_5xx_each_group     = datadog_monitor.http_5xx_each_group.id
    error_each_request      = datadog_monitor.error_each_request.id
  }
}
