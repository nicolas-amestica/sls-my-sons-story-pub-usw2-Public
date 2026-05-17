# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

- **Serverless Framework** v4.5.0 — infrastructure as code para AWS Lambda + HTTP API
- **Node.js 20** (ES Modules, `"type": "module"`) sobre arquitectura **ARM64** (Graviton)
- **AWS SDK v3**: `@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb`, `@aws-sdk/client-s3`
- **Middy** para el stack de middleware en cada handler Lambda
- **esbuild** para bundling individual por función (sin minificación, con source maps)

## Comandos principales

```bash
# Desarrollo local
npm run offline:birth        # api-birthdate en http://localhost:3210
npm run offline:history      # api-history en http://localhost:3211

# Deploy
npm run deploy:birth:dev     # api-birthdate → dev (us-east-1)
npm run deploy:birth:prd     # api-birthdate → producción
npm run deploy:history:dev   # api-history → dev
npm run deploy:history:prd   # api-history → producción
```

No hay comandos de lint ni test definidos en `package.json`.

## Arquitectura

El proyecto es un **monorepo con dos microservicios independientes**, cada uno con su propio `serverless.yml`, tabla DynamoDB y pipeline de deploy:

- **`services/api-birthdate/`** — CRUD de registros de nacimiento + cálculo de edad
- **`services/api-history/`** — CRUD de entradas de diario con adjuntos en S3

Ambos servicios comparten:
- **`libs/`** — clientes DynamoDB/S3, cálculo de edad, middleware
- **`helpers/`** — parseo de eventos, formato de respuestas
- **`common/custom.yml`** — configuración centralizada (regiones, retención de logs, X-Ray)

## Convenciones

**Handlers:** archivo kebab-case con versión (`create-birth-v1.js`), export nombrado `main`, siempre envuelto con `standardMiddleware()` de `libs/middleware/index.js`.

**Nombres de tablas DynamoDB:** `{entidad}_pub_aws2-{stage}-pri-{siglaRegion}` (ej: `born_pub_aws2-dev-pri-use1`)

**Claves DynamoDB:**
- `pk` (HASH) + `sk` (RANGE) como clave primaria
- `gsiOne` como clave del GSI para lookups por ID público
- IDs generados con `uuidv7`; adjuntos S3 usan `ulid`

**Soft delete:** los items se marcan con `deletedAt` en lugar de borrarse físicamente. Usar `isActiveItem()` de `libs/dynamo-soft-delete.js` para filtrar.

**Respuestas:** siempre usar las helpers de `helpers/responses.js` — estructura unificada `{ state, metadata, data }`.

## Middleware stack (Middy)

Orden aplicado por `standardMiddleware()`:
1. `correlationIdMiddleware` — propagación de `X-Correlation-Id`
2. `loggerMiddleware` — logging de ciclo de vida request/response
3. `httpJsonBodyParser` — parseo de body JSON
4. `eventParserMiddleware` — normaliza `pathParams`, `queryParams`, `body` en `event.input`
5. `cors` — headers CORS (origins vía env var)
6. `errorHandlerMiddleware` — formato unificado de errores con `statusCode`

## Entorno y perfiles AWS

- **Perfil dev:** `pa-dev` | **Perfil prod:** `pa-prd`
- **Región por defecto:** `us-east-1`; el `common/custom.yml` define siglas para otras regiones
- **Stages:** `dev` (logs 7 días, X-Ray off) / `prd` (logs 30 días, X-Ray on)
- Variables de entorno relevantes: `DYNAMODB_TABLE`, `MEDIA_BUCKET`, `STAGE`, `CORS_ALLOWED_ORIGINS`
- En modo offline (`IS_OFFLINE=true`) el cliente DynamoDB usa credenciales del perfil AWS (`pa-{stage}`) via `fromIni`; en Lambda usa el rol IAM sin perfil explícito.

## Dependencia de deploy entre servicios

`api-history` reutiliza el HTTP API Gateway de `api-birthdate` via referencia cross-stack:
```yaml
httpApi:
  id: ${cf:api-birthdate-${self:provider.stage}.HttpApiId}
```
**Siempre desplegar `api-birthdate` antes que `api-history`.**

## Patrones DynamoDB internos

- El `pk` es una constante fija definida en `store.js` de cada servicio (`"BIRTH"` o `"DIARY"`), no un valor dinámico por registro.
- El `sk` sigue el patrón `ENTITY_TYPE#uuid` (ej. `PROFILE#01abc...`, `ENTRY#01abc...`).
- `libs/dynamodb-v3.js:put()` retorna directamente `params.Item` (no la respuesta DynamoDB cruda).
- `libs/dynamodb-v3.js:update()` usa `ReturnValues: "ALL_NEW"` por defecto, retornando el item completo actualizado.
- `libs/dynamodb-v3.js:iterativeQuery()` pagina automáticamente hasta obtener todos los resultados.

## esbuild y módulos

El root `package.json` usa `"type": "module"` (ESM), pero esbuild compila a `format: "cjs"`. Los handlers usan `import/export` en fuente, pero el bundle desplegado es CommonJS.
