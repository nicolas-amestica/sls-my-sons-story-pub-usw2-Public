import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import { getPresignedUrl } from "../../../libs/s3-v3.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE, MEDIA_BUCKET } = process.env;
const ACTION = "Listar nacimientos activos";

const handler = async () => {
  const items = await store.listActive(DYNAMODB_TABLE);
  const enriched = await Promise.all(
    items.map(async (item) => {
      if (item.profilePhotoKey) {
        return { ...item, profilePhotoUrl: await getPresignedUrl({ Bucket: MEDIA_BUCKET, Key: item.profilePhotoKey }, 86400) };
      }
      return item;
    })
  );
  return success(200, { Items: enriched }, ACTION);
};

export const main = standardMiddleware(handler);
