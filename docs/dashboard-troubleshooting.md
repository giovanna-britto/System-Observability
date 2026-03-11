# Dashboard sem dados (APM e Traces com dados)

Se `APM Services` e `Traces` mostram dados, mas o dashboard fica vazio, use este checklist.

## 1) Time range e template variables

- Time range: `Last 1 hour` ou `Last 4 hours`
- `service=observability-lab-api`
- `env=staging` (ou valor real do `DD_ENV`)

## 2) Validar metricas disponiveis

No Metrics Explorer, pesquise por:

- `trace.express.request.hits`
- `trace.express.request.errors`
- `trace.express.request`

Se nao aparecerem, sua conta pode estar com namespace diferente.

## 3) Descobrir nome real da metrica

No Metrics Explorer, busque por `trace.` e pegue o nome que existe.
Depois substitua as queries do dashboard/monitores.

## 4) Testar query minima

Widget simples com query:

```text
sum:trace.express.request.hits{service:observability-lab-api,env:staging}
```

Se essa query nao retornar serie, o problema e nome de metrica/escopo.

## 5) Logs separados de metricas

Mesmo com logs chegando, os widgets de metrica podem ficar vazios se a metrica nao estiver habilitada/nominalmente correta.

## 6) Fallback (dashboard com Log Stream)

Use widgets de logs enquanto ajusta metricas:

- query: `service:observability-lab-api`
- query de erro: `service:observability-lab-api @message:request.error`
