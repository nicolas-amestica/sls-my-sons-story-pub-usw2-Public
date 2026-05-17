import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE } = process.env;
const ACTION = "Crear registro de nacimiento";

const handler = async (event) => {
  const { firstName, paternalLastName, maternalLastName, lastName, birthDate, birthTime, birthDateTimeIso } = event.body || {};

  const resolvedPaternalLastName = paternalLastName || lastName;
  if (!firstName || !resolvedPaternalLastName) {
    const err = new Error("firstName y paternalLastName son requeridos");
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
    paternalLastName: resolvedPaternalLastName,
    maternalLastName: maternalLastName || '',
    birthDate,
    birthTime,
    birthDateTimeIso,
  });
  const saved = await store.insert(DYNAMODB_TABLE, item);
  return success(201, saved, ACTION);
};

export const main = standardMiddleware(handler);
