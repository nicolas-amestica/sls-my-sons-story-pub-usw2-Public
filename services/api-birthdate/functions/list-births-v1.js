import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE } = process.env;
const ACTION = "Listar nacimientos activos";

const handler = async () => {
  const items = await store.listActive(DYNAMODB_TABLE);
  return success(200, { Items: items }, ACTION);
};

export const main = standardMiddleware(handler);
