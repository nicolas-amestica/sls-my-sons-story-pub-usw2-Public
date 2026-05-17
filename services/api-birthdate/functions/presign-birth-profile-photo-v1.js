import { ulid } from "ulid";
import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import { isActiveItem } from "../../../libs/dynamo-soft-delete.js";
import { putPresignedUrl } from "../../../libs/s3-v3.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE, MEDIA_BUCKET } = process.env;
const ACTION = "Presignar subida de foto de perfil";

const handler = async (event) => {
  const { id } = event.pathParams;
  const { fileName, contentType } = event.body || {};

  if (!id) {
    const err = new Error("id requerido");
    err.statusCode = 400;
    throw err;
  }
  if (!fileName || !contentType) {
    const err = new Error("fileName y contentType requeridos");
    err.statusCode = 400;
    throw err;
  }

  const existing = await store.findByPublicId(DYNAMODB_TABLE, id);
  if (!existing || !isActiveItem(existing)) {
    const err = new Error("Registro no encontrado");
    err.statusCode = 404;
    throw err;
  }

  const safe = (fileName || "foto").replace(/[^a-zA-Z0-9._-]/g, "_");
  const key = `perfil/${id}/${ulid()}-${safe}`;
  const uploadUrl = await putPresignedUrl({ Bucket: MEDIA_BUCKET, Key: key, ContentType: contentType }, 600);

  return success(200, { uploadUrl, key, fileName, contentType }, ACTION);
};

export const main = standardMiddleware(handler);
