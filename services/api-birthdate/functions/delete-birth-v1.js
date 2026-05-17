import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import { isActiveItem } from "../../../libs/dynamo-soft-delete.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE } = process.env;
const ACTION = "Borrado lógico de nacimiento";

const handler = async (event) => {
  const { id } = event.pathParams;
  if (!id) {
    const err = new Error("id requerido");
    err.statusCode = 400;
    throw err;
  }

  const existing = await store.findByPublicId(DYNAMODB_TABLE, id);
  if (!existing || !isActiveItem(existing)) {
    const err = new Error("Registro no encontrado");
    err.statusCode = 404;
    throw err;
  }

  const result = await store.softDelete(DYNAMODB_TABLE, existing.pk, existing.sk);
  return success(200, { id, deletedAt: result?.deletedAt }, ACTION);
};

export const main = standardMiddleware(handler);
