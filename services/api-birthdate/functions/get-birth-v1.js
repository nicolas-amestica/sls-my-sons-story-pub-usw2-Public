import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import { isActiveItem } from "../../../libs/dynamo-soft-delete.js";
import { getPresignedUrl } from "../../../libs/s3-v3.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE, MEDIA_BUCKET } = process.env;
const ACTION = "Obtener nacimiento por id";

const handler = async (event) => {
  const { id } = event.pathParams;
  if (!id) {
    const err = new Error("id requerido");
    err.statusCode = 400;
    throw err;
  }

  const item = await store.findByPublicId(DYNAMODB_TABLE, id);
  if (!item || !isActiveItem(item)) {
    const err = new Error("Registro no encontrado");
    err.statusCode = 404;
    throw err;
  }

  if (item.profilePhotoKey) {
    item.profilePhotoUrl = await getPresignedUrl({ Bucket: MEDIA_BUCKET, Key: item.profilePhotoKey }, 86400);
  }

  return success(200, { Item: item }, ACTION);
};

export const main = standardMiddleware(handler);
