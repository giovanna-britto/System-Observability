# Terraform - Observability Baseline

Este diretório provisiona componentes de observabilidade no Datadog:

- 1 dashboard focado em APM/Traces
- 3 monitores
- 1 synthetic test (health)

## Requisitos

- Terraform >= 1.5
- Datadog API Key
- Datadog Application Key

## Uso

```bash
cd observability/terraform

export TF_VAR_datadog_api_key="<DATADOG_API_KEY>"
export TF_VAR_datadog_app_key="<DATADOG_APP_KEY>"
export TF_VAR_service_name="observability-lab-api"
export TF_VAR_env="staging"
export TF_VAR_base_url="https://pods-datadog-e1e94a0d816b.herokuapp.com"
export TF_VAR_slack_handle="@slack-observability"

terraform init
terraform plan
terraform apply
```

## Observacoes

- Se sua conta nao tiver Synthetics habilitado, comente o recurso `datadog_synthetics_test.health_check`.
- Se metricas `trace.express.request.*` nao existirem na sua conta, ajuste queries para o namespace disponivel no Metrics Explorer.
