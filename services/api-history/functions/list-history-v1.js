import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE } = process.env;
const ACTION = "Listar historias activas";

const handler = async (event) => {
  const { birthdateId } = event.queryParams || {};
  const items = birthdateId
    ? await store.listByBirthdate(DYNAMODB_TABLE, birthdateId)
    : await store.listActive(DYNAMODB_TABLE);
  return success(200, { Items: items }, ACTION);
};

export const main = standardMiddleware(handler);
