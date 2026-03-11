output "dashboard_id" {
  value = datadog_dashboard_json.apm_traces_focused.id
}

output "monitor_ids" {
  value = {
    error_rate  = datadog_monitor.error_rate.id
    latency_p95 = datadog_monitor.latency_p95.id
    no_traffic  = datadog_monitor.no_traffic.id
  }
}
