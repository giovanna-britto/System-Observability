# Datadog Observability Lab (Node.js + Express + Heroku)

Laboratorio completo para praticar observabilidade ponta a ponta com Datadog em uma API REST ficticia, com foco em logs estruturados, traces/APM, erros controlados e simulacao de trafego.

## 1) Visao geral do projeto

Este projeto simula um backend B2B simples com clientes em estagios diferentes (`lead`, `opportunity`, `client`).

A API inclui:
- `GET /health` para health check
- `POST /transaction` com sucesso/falha/latencia controlados
- `GET /quote` e `POST /swap-quote` para comparar rotas com comportamento diferente
- rotas de teste de erro (`/test/handled-error`, `/test/async-error`, `/test/unhandled-error`)

## 2) Arquitetura simples do laboratorio

- `Express` para API REST
- `Winston` para logs JSON estruturados
- `dd-trace` para APM/trace com tags de customer
- middleware de observabilidade para medir duracao, status, rota e contexto de customer
- script de simulacao para gerar carga artificial por minutos

Fluxo por request:
1. middleware gera/propaga `request_id`
2. captura headers `x-customer-id` e `x-customer-stage`
3. injeta tags no span ativo do Datadog (quando tracer estiver ativo)
4. ao finalizar resposta, loga evento estruturado com latencia e status

## 3) Requisitos

- Node.js `>= 18.18`
- npm
- Conta Heroku (para deploy)
- Conta Datadog (opcional local, recomendada para observabilidade completa)

## 4) Instalacao

```bash
npm install
```

## 5) Execucao local

1. Copie variaveis exemplo:
```bash
cp .env.example .env
```

2. Suba a API:
```bash
npm run dev
```

3. Verifique health:
```bash
curl -s http://localhost:3000/health | jq
```

4. Rode simulador de trafego:
```bash
npm run simulate:traffic
```

## 6) Variaveis de ambiente

Arquivo base: `.env.example`

Principais variaveis:
- `PORT`: porta HTTP da API
- `NODE_ENV`: ambiente (`development`, `production`)
- `LOG_LEVEL`: nivel de log Winston (`info`, `warn`, `error`)
- `DD_TRACE_ENABLED`: ativa/desativa tracer sem quebrar a API
- `DD_SERVICE`, `DD_ENV`, `DD_VERSION`: identidade APM no Datadog
- `DD_LOGS_INJECTION`: injecao de contexto de trace nos logs
- `DD_AGENT_HOST`, `DD_TRACE_AGENT_PORT`: endpoint do Datadog Agent
- `SIM_BASE_URL`, `SIM_DURATION_SECONDS`, `SIM_RPS`: configuracao default do simulador

Observacao:
- Sem Datadog configurado, a API continua funcional.
- Traces serao enviados apenas se houver Agent acessivel.

## 7) Execucao do simulador de trafego

Script: `scripts/traffic-simulator.js`

Exemplos:

```bash
# defaults do .env
npm run simulate:traffic

# execucao curta
npm run simulate:traffic:quick

# custom por argumento
node scripts/traffic-simulator.js --base-url=http://localhost:3000 --duration-seconds=120 --rps=5
```

O simulador:
- alterna entre `/transaction`, `/quote`, `/swap-quote`
- varia `x-customer-id` e `x-customer-stage`
- gera sucessos e falhas (esperado)
- imprime resumo final (`total`, `success`, `failed`)

## 8) Testes manuais via curl

### Health
```bash
curl -i http://localhost:3000/health
```

### Transaction com headers de customer
```bash
curl -i -X POST http://localhost:3000/transaction \
  -H 'Content-Type: application/json' \
  -H 'x-customer-id: cust_9001' \
  -H 'x-customer-stage: opportunity' \
  -d '{"amount": 350, "asset": "USDC", "network": "base"}'
```

### Quote
```bash
curl -i 'http://localhost:3000/quote?amount=120&fromAsset=USDC&toAsset=BTC' \
  -H 'x-customer-id: cust_9002' \
  -H 'x-customer-stage: lead'
```

### Swap quote
```bash
curl -i -X POST http://localhost:3000/swap-quote \
  -H 'Content-Type: application/json' \
  -H 'x-customer-id: cust_9003' \
  -H 'x-customer-stage: client' \
  -d '{"amount": 550, "fromAsset": "ETH", "toAsset": "USDT", "protocol": "mock-amm"}'
```

### Erro tratado
```bash
curl -i http://localhost:3000/test/handled-error
```

### Erro assincrono controlado
```bash
curl -i http://localhost:3000/test/async-error
```

### Erro nao tratado (apenas laboratorio)
```bash
curl -i http://localhost:3000/test/unhandled-error
```

## 9) Deploy no Heroku

### 9.1 Criar app e fazer deploy
```bash
heroku login
heroku create <nome-do-app>
git init
git add .
git commit -m "initial observability lab"
heroku git:remote -a <nome-do-app>
git push heroku main
```

### 9.2 Configurar variaveis no Heroku
```bash
heroku config:set NODE_ENV=production
heroku config:set APP_VERSION=1.0.0
heroku config:set DD_TRACE_ENABLED=true
heroku config:set DD_SERVICE=observability-lab-api
heroku config:set DD_ENV=staging
heroku config:set DD_VERSION=1.0.0
heroku config:set DD_LOGS_INJECTION=true
```

### 9.3 Conferir app
```bash
heroku ps:scale web=1
heroku open
heroku logs --tail
```

## 10) Integracao com Datadog (Heroku)

Existem 2 canais principais:
1. APM/metrics via Datadog Agent no dyno (buildpack Datadog)
2. Logs da plataforma Heroku via Log Drain para Datadog

### 10.1 Buildpacks recomendados
A ordem importa: Datadog buildpack antes do Node.js buildpack.

```bash
heroku buildpacks:clear -a <nome-do-app>
heroku buildpacks:add --index 1 https://github.com/DataDog/heroku-buildpack-datadog.git -a <nome-do-app>
heroku buildpacks:add --index 2 heroku/nodejs -a <nome-do-app>
```

### 10.2 Variaveis Datadog no Heroku
```bash
heroku config:set DD_API_KEY=<sua_api_key_datadog>
heroku config:set DD_SITE=datadoghq.com
heroku config:set DD_DYNO_HOST=true
heroku config:set DD_APM_ENABLED=true
heroku config:set DD_LOGS_ENABLED=true
heroku config:set DD_SERVICE=observability-lab-api
heroku config:set DD_ENV=staging
heroku config:set DD_VERSION=1.0.0
```

### 10.3 Log drain Heroku -> Datadog
No Datadog, gere/identifique endpoint de log intake e configure no Heroku:

```bash
heroku drains:add "https://http-intake.logs.datadoghq.com/v1/input/<seu_token>?ddsource=heroku&service=observability-lab-api" -a <nome-do-app>
```

### 10.4 Validar integracao
- Acesse `APM > Services` e procure `observability-lab-api`
- Em `Logs`, filtre por `service:observability-lab-api`
- Gere trafego com o simulador apontando para URL do Heroku
- Valide correlacao de logs com traces (log injection)

## 11) O que observar no Datadog depois que estiver rodando

- Latencia por rota: `/transaction` vs `/quote` vs `/swap-quote`
- Taxa de erro por endpoint
- Distribuicao de status HTTP (2xx, 4xx, 5xx)
- Comparacao por `customer_stage` (`lead`, `opportunity`, `client`)
- Eventos de erro controlado (`request.error`, `process.unhandledRejection`, `process.uncaughtException`)
- Correlacao entre picos de latencia e erros

Sugestao de tags/filtros:
- `service:observability-lab-api`
- `env:staging` ou `env:dev`
- `customer.stage:lead`
- `resource_name:POST /transaction`

## 12) Possiveis proximos passos

1. Adicionar testes automatizados (Jest + supertest) para regressao de comportamento.
2. Adicionar metricas customizadas (ex: contador por `customer_stage`).
3. Criar dashboards e monitores no Datadog (latencia p95, erro > X%).
4. Simular dependencia externa (provider) com circuit breaker.
5. Incluir feature flags para ativar/desativar rotas de erro em producao.

## 13) Camada 3 (operacao e maturidade)

Arquivos entregues para a camada 3:

- Runbook de incidentes: `docs/runbook-incidente.md`
- Plano de testes Synthetics: `docs/synthetics.md`
- Troubleshooting de dashboard sem dados: `docs/dashboard-troubleshooting.md`
- Baseline em Terraform: `observability/terraform/`

Aplicar baseline Terraform:

```bash
cd observability/terraform
export TF_VAR_datadog_api_key="<DATADOG_API_KEY>"
export TF_VAR_datadog_app_key="<DATADOG_APP_KEY>"
terraform init
terraform plan
terraform apply
```

## 14) Quando APM/Traces aparecem mas dashboard fica vazio

1. Ajustar time range para `Last 1 hour` ou `Last 4 hours`.
2. Conferir variaveis de template (`service`, `env`) no dashboard.
3. Validar no Metrics Explorer se `trace.express.request.*` existe na sua conta.
4. Se necessario, trocar queries para o namespace de metricas disponivel.
5. Usar `docs/dashboard-troubleshooting.md` como checklist completo.

## Estrutura de pastas

```text
.
├── .env.example
├── .gitignore
├── Procfile
├── README.md
├── docs
│   ├── dashboard-troubleshooting.md
│   ├── runbook-incidente.md
│   └── synthetics.md
├── observability
│   └── terraform
│       ├── README.md
│       ├── dashboards
│       │   └── apm-traces-focused.json.tftpl
│       ├── main.tf
│       ├── outputs.tf
│       ├── variables.tf
│       └── versions.tf
├── package.json
├── scripts
│   └── traffic-simulator.js
└── src
    ├── app.js
    ├── config
    │   └── env.js
    ├── logger.js
    ├── middleware
    │   ├── error-handler.js
    │   ├── request-context.js
    │   └── request-observability.js
    ├── routes
    │   ├── health.js
    │   ├── quote.js
    │   ├── test-errors.js
    │   └── transaction.js
    ├── server.js
    ├── services
    │   ├── quote-service.js
    │   └── transaction-service.js
    ├── tracer.js
    └── utils
        ├── random.js
        └── sleep.js
```

## Referencias oficiais

- Datadog Heroku Buildpack: https://docs.datadoghq.com/agent/basic_agent_usage/heroku/
- Datadog Node.js APM (`dd-trace`): https://docs.datadoghq.com/tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs/
- Heroku Log Drains: https://devcenter.heroku.com/articles/log-drains
