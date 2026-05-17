import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import { computeAgeBreakdown } from "../../../libs/age-from-birth.js";
import { isActiveItem } from "../../../libs/dynamo-soft-delete.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE } = process.env;
const ACTION = "Calcular edad desde nacimiento";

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

  const breakdown = computeAgeBreakdown(item.birthDateTimeIso);
  return success(
    200,
    {
      record: {
        id: item.id,
        firstName: item.firstName,
        lastName: item.lastName,
        birthDateTimeIso: item.birthDateTimeIso,
      },
      breakdown,
    },
    ACTION
  );
};

export const main = standardMiddleware(handler);
