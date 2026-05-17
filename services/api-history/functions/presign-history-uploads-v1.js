import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import { isActiveItem } from "../../../libs/dynamo-soft-delete.js";
import * as store from "../store.js";
import * as att from "../attachments.js";

const { DYNAMODB_TABLE, MEDIA_BUCKET } = process.env;
const ACTION = "Presignar subida de adjuntos";

const handler = async (event) => {
  const { id } = event.pathParams;
  const { files } = event.body || {};

  if (!id) {
    const err = new Error("id requerido");
    err.statusCode = 400;
    throw err;
  }
  if (!Array.isArray(files) || files.length === 0) {
    const err = new Error("files[] requerido: { fileName, contentType }");
    err.statusCode = 400;
    throw err;
  }

  const existing = await store.findByPublicId(DYNAMODB_TABLE, id);
  if (!existing || !isActiveItem(existing)) {
    const err = new Error("Registro no encontrado");
    err.statusCode = 404;
    throw err;
  }

  const uploads = [];
  for (const f of files) {
    if (!f?.fileName || !f?.contentType) {
      const err = new Error("Cada archivo requiere fileName y contentType");
      err.statusCode = 400;
      throw err;
    }
    const key = att.buildAttachmentKey(id, f.fileName);
    const uploadUrl = await att.presignPut(MEDIA_BUCKET, key, f.contentType);
    uploads.push({
      uploadUrl,
      key,
      fileName: f.fileName,
      contentType: f.contentType,
    });
  }

  return success(200, { uploads }, ACTION);
};

export const main = standardMiddleware(handler);
