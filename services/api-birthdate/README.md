# api-birthdate

Servicio **Serverless** que expone la API REST de **nacimientos** y define el **HTTP API** compartido con `api-history`.

## Endpoints (`/v1/nacimientos`)

| Método | Ruta | Handler | Descripción |
|--------|------|---------|-------------|
| `POST` | `/v1/nacimientos` | `create_birth_v1` | Crear registro |
| `GET` | `/v1/nacimientos` | `list_births_v1` | Listar |
| `GET` | `/v1/nacimientos/{id}` | `get_birth_v1` | Detalle |
| `GET` | `/v1/nacimientos/{id}/edad` | `get_birth_age_v1` | Edad calculada |
| `PUT` | `/v1/nacimientos/{id}` | `update_birth_v1` | Actualizar |
| `DELETE` | `/v1/nacimientos/{id}` | `delete_birth_v1` | Eliminar |

## Infraestructura

- **DynamoDB** tabla `BornTable`: nombre `born_pub_aws2-${stage}-pri-${shortRegion}` (pay-per-request, GSI `gsiOne-index`).
- **API Gateway HTTP API** con CORS habilitado; su ID se exporta en el stack para que `api-history` adjunte rutas al mismo API.

## Despliegue

Desde la **raíz** del monorepo:

```bash
npm run deploy:birth:dev    # o deploy:birth:prd
```

El comando hace `cd` a esta carpeta y ejecuta `serverless deploy` con región y stage configurados en `package.json`.

**Este servicio debe desplegarse antes que `api-history`.**

## Desarrollo local

```bash
# Desde la raíz del repo
npm run offline:birth
```

Puerto por defecto: **3210** (`common/custom.yml` → `serverless-offline.httpPort`).

## Código

- Funciones Lambda: `functions/*.js`
- Acceso a datos: `store.js`
- Configuración: `serverless.yml` (esbuild, Node 20, runtime `nodejs20.x`, arquitectura `arm64`)

## Variables de entorno (Lambda)

| Variable | Uso |
|----------|-----|
| `STAGE` | Etapa (`dev`, `prd`, …) |
| `DYNAMODB_TABLE` | Nombre de la tabla DynamoDB |
| `IS_OFFLINE` | Modo local con `serverless-offline` |
