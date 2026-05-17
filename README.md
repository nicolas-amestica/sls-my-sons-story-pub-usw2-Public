# My Son's Story — API serverless

Monorepo de APIs HTTP en **AWS Lambda** (Node.js 20, ARM64) con **Amazon API Gateway HTTP API**, **DynamoDB** y, en el servicio de historias, **S3**. Gestión con [Serverless Framework 4](https://www.serverless.com/).

## Requisitos

- **Node.js** ≥ 20
- **AWS CLI** configurado con perfiles `pa-dev` y `pa-prd` (o los que indiques en `serverless.yml`)
- Dependencias en la **raíz** del repo: `npm install`

## Estructura

| Ruta | Descripción |
|------|-------------|
| `common/custom.yml` | Etapas, retención de logs, X-Ray, alias de región, puerto de `serverless-offline` |
| `libs/` | Clientes DynamoDB/S3, middleware Middy, utilidades compartidas |
| `helpers/` | Helpers HTTP / parsing de eventos |
| `services/api-birthdate/` | CRUD de nacimientos + cálculo de edad |
| `services/api-history/` | CRUD de historias, adjuntos (presign + registro) |
| `postman/` | Colección Postman de la API |

Cada servicio tiene su propio `serverless.yml` y **README** en su carpeta.

## Orden de despliegue

**Importante:** despliega primero **api-birthdate** y después **api-history**. El servicio de historias reutiliza el **HTTP API** creado por nacimientos (`HttpApiId` vía CloudFormation), para exponer todo bajo la **misma URL base**.

```bash
npm run deploy:birth:dev
npm run deploy:history:dev
```

Para producción, sustituye por `deploy:*:prd` (y el perfil/stage que corresponda).

## Desarrollo local

Los scripts usan `AWS_PROFILE=pa-dev` y `IS_OFFLINE=true` (ajusta si tu perfil es otro).

```bash
# API nacimientos — puerto por defecto 3210 (custom.yml)
npm run offline:birth

# API historias — puerto 3211
npm run offline:history
```

## Documentación de endpoints

- Detalle por servicio: `services/api-birthdate/README.md` y `services/api-history/README.md`
- Pruebas: `postman/my-sons-story-api.postman_collection.json`

## Tablas y bucket (nombres orientativos)

Los nombres reales incluyen `stage` y alias de región (`pri-use1`, etc.):

- Nacimientos: `born_pub_aws2-{stage}-pri-{shortRegion}`
- Historias: `history_pub_aws2-{stage}-pri-{shortRegion}`
- Medios (historias): `baby-history-media-{stage}-pri-{shortRegion}`

## Licencia

Privado (`private: true` en `package.json`).
