# api-history

Servicio **Serverless** de **historias / diario** con CRUD en **DynamoDB** y **adjuntos** en **S3** (subida vía URL prefirmada y registro del metadata en el registro).

## Dependencia con api-birthdate

Este stack **no crea un HTTP API nuevo**: referencia el existente del stack `api-birthdate-${stage}`:

```yaml
httpApi:
  id: ${cf:api-birthdate-${self:provider.stage}.HttpApiId}
```

Por tanto **despliega primero** `api-birthdate` en el mismo `stage` y región.

## Endpoints (`/v1/historias`)

| Método | Ruta | Handler | Descripción |
|--------|------|---------|-------------|
| `POST` | `/v1/historias` | `create_history_v1` | Crear entrada |
| `GET` | `/v1/historias` | `list_history_v1` | Listar |
| `GET` | `/v1/historias/{id}` | `get_history_v1` | Detalle |
| `PUT` | `/v1/historias/{id}` | `update_history_v1` | Actualizar |
| `DELETE` | `/v1/historias/{id}` | `delete_history_v1` | Baja lógica (soft delete) |
| `POST` | `/v1/historias/{id}/adjuntos/presign` | `presign_history_uploads_v1` | URL prefirmada para subir a S3 |
| `POST` | `/v1/historias/{id}/adjuntos` | `register_history_attachment_v1` | Registrar adjunto tras subida |

## Infraestructura

- **DynamoDB** tabla `HistoryTable`: `history_pub_aws2-${stage}-pri-${shortRegion}` (GSI `gsiOne-index`).
- **S3** bucket `HistoryMediaBucket`: `baby-history-media-${stage}-pri-${shortRegion}` para objetos de adjuntos.

## Despliegue

Desde la **raíz** del monorepo:

```bash
npm run deploy:history:dev   # o deploy:history:prd
```

Asegúrate de que `api-birthdate` ya esté desplegado en ese **stage**.

## Desarrollo local

```bash
npm run offline:history
```

Usa el puerto **3211** para no chocar con `api-birthdate` offline.

## Código

- Funciones Lambda: `functions/*.js`
- Persistencia y adjuntos: `store.js`, `attachments.js`
- Configuración: `serverless.yml`

## Variables de entorno (Lambda)

| Variable | Uso |
|----------|-----|
| `STAGE` | Etapa |
| `DYNAMODB_TABLE` | Tabla de historias |
| `MEDIA_BUCKET` | Bucket S3 de adjuntos |
| `IS_OFFLINE` | Modo local |
