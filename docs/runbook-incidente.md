# Runbook de Incidente - Observability Lab

Este runbook define o fluxo padrao para tratar alertas da API `observability-lab-api`.

## Escopo

- Ambiente: `staging`
- Service: `observability-lab-api`
- Rotas principais: `POST /transaction`, `GET /quote`, `POST /swap-quote`

## Alertas monitorados

1. Taxa de erro alta
2. Latencia p95 alta
3. Queda de trafego

## Fluxo de resposta

1. Confirmar alerta
- Abra o monitor e valide: janela de tempo, status atual e ultima mudanca.
- Ignore alertas sem impacto real (flapping curto < 2 minutos).

2. Identificar blast radius
- Abra APM Service page.
- Compare rotas para localizar onde a degradacao comecou.
- Confirme se afeta todos os `customer_stage` ou apenas um subconjunto.

3. Correlacionar com traces
- Abra traces mais lentos/erro.
- Valide tags: `customer.id`, `customer.stage`, `request.id`.
- Procure padrao por endpoint e codigo de status.

4. Correlacionar com logs
- Logs Explorer query base:
  - `service:observability-lab-api env:staging`
- Erro:
  - `service:observability-lab-api @message:request.error`
- Transacao rejeitada:
  - `service:observability-lab-api @error_code:RISK_REJECTED`

5. Mitigar
- Se for erro funcional esperado (simulacao): reduzir rps do simulador.
- Se for erro anormal: reiniciar dyno e validar recuperacao.
- Se persistir: rollback para commit anterior.

6. Validar recuperacao
- p95 retorna ao baseline (< 800ms)
- erro < 5%
- monitores em `OK`

7. Post-mortem curto
- Resumir causa raiz, impacto e acao preventiva.

## Comandos uteis

```bash
heroku logs --tail -a pods-datadog
heroku ps -a pods-datadog
heroku restart -a pods-datadog
node scripts/traffic-simulator.js --base-url=https://pods-datadog-e1e94a0d816b.herokuapp.com --duration-seconds=180 --rps=3
```

## Tabela de severidade

- Sev3: degradacao leve sem indisponibilidade
- Sev2: erro alto sustentado por > 10 min
- Sev1: indisponibilidade total ou perda de telemetria
