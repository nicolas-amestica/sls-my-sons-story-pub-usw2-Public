import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE } = process.env;
const ACTION = "Crear registro de nacimiento";

const handler = async (event) => {
  const { firstName, lastName, birthDate, birthTime, birthDateTimeIso } = event.body || {};

  if (!firstName || !lastName) {
    const err = new Error("firstName y lastName son requeridos");
    err.statusCode = 400;
    throw err;
  }
  const hasParts =
    birthDate &&
    birthTime != null &&
    String(birthTime).trim() !== "";
  if (!birthDateTimeIso && !hasParts) {
    const err = new Error("Proporcione birthDate y birthTime o birthDateTimeIso");
    err.statusCode = 400;
    throw err;
  }

  const item = store.buildBirthItem({
    firstName,
    lastName,
    birthDate,
    birthTime,
    birthDateTimeIso,
  });
  const saved = await store.insert(DYNAMODB_TABLE, item);
  return success(201, saved, ACTION);
};

export const main = standardMiddleware(handler);
