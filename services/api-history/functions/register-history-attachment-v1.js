import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import { isActiveItem } from "../../../libs/dynamo-soft-delete.js";
import * as store from "../store.js";
import * as att from "../attachments.js";

const { DYNAMODB_TABLE, MEDIA_BUCKET } = process.env;
const ACTION = "Registrar adjunto subido a S3";

const handler = async (event) => {
  const { id } = event.pathParams;
  const { key, fileName, contentType } = event.body || {};

  if (!id || !key || !fileName || !contentType) {
    const err = new Error("id (path), key, fileName y contentType son requeridos");
    err.statusCode = 400;
    throw err;
  }

  if (!att.keyBelongsToHistory(key, id)) {
    const err = new Error("La clave S3 no corresponde a esta historia");
    err.statusCode = 400;
    throw err;
  }

  const existing = await store.findByPublicId(DYNAMODB_TABLE, id);
  if (!existing || !isActiveItem(existing)) {
    const err = new Error("Registro no encontrado");
    err.statusCode = 404;
    throw err;
  }

  const updated = await store.registerAttachment(DYNAMODB_TABLE, existing.pk, existing.sk, {
    key,
    fileName,
    contentType,
  });
  const downloadUrl = await att.presignGet(MEDIA_BUCKET, key, 600);

  return success(
    200,
    {
      record: updated,
      downloadUrl,
    },
    ACTION
  );
};

export const main = standardMiddleware(handler);
