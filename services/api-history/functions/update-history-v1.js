import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import { isActiveItem } from "../../../libs/dynamo-soft-delete.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE } = process.env;
const ACTION = "Actualizar historia";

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

  const body = event.body || {};
  if (body.journalDate && !/^\d{4}-\d{2}-\d{2}$/.test(body.journalDate)) {
    const err = new Error("journalDate debe ser YYYY-MM-DD");
    err.statusCode = 400;
    throw err;
  }

  const updated = await store.updateStory(DYNAMODB_TABLE, existing.pk, existing.sk, {
    story: body.story,
    journalDate: body.journalDate,
  });
  return success(200, updated, ACTION);
};

export const main = standardMiddleware(handler);
