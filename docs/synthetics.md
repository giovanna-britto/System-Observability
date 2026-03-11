# Synthetics - Plano de Testes

Crie 3 testes HTTP no Datadog Synthetics.

## 1) Health Check

- Tipo: API Test
- Metodo: `GET`
- URL: `https://pods-datadog-e1e94a0d816b.herokuapp.com/health`
- Frequencia: 1 min
- Assertions:
  - status code = 200
  - body JSON path `$.status` equals `ok`
- Tags:
  - `service:observability-lab-api`
  - `env:staging`

## 2) Transaction Basica

- Tipo: API Test
- Metodo: `POST`
- URL: `https://pods-datadog-e1e94a0d816b.herokuapp.com/transaction`
- Headers:
  - `Content-Type: application/json`
  - `x-customer-id: synthetic_customer_01`
  - `x-customer-stage: opportunity`
- Body:
```json
{"amount":120,"asset":"USDC","network":"base"}
```
- Frequencia: 2 min
- Assertions:
  - status code is one of `201` or `422`
  - response time < 2000ms

## 3) Quote Endpoint

- Tipo: API Test
- Metodo: `GET`
- URL: `https://pods-datadog-e1e94a0d816b.herokuapp.com/quote?amount=100&fromAsset=USDC&toAsset=BTC`
- Headers:
  - `x-customer-id: synthetic_customer_02`
  - `x-customer-stage: lead`
- Frequencia: 2 min
- Assertions:
  - status code is one of `200` or `504`
  - response time < 1500ms

## Alertas recomendados

- Disparar em 2 falhas consecutivas
- Recuperar em 1 sucesso

## Observacao importante

Como as rotas simulam falhas controladas, os testes devem aceitar codigos alternativos (201/422 e 200/504), para evitar falso positivo.
