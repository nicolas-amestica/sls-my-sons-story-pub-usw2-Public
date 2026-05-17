import { success } from "../../../helpers/responses.js";
import { standardMiddleware } from "../../../libs/middleware/index.js";
import * as store from "../store.js";

const { DYNAMODB_TABLE } = process.env;
const ACTION = "Crear entrada de diario";

const handler = async (event) => {
  const { story, journalDate, birthdateId } = event.body || {};
  if (!story || !journalDate) {
    const err = new Error("story y journalDate son requeridos (journalDate: YYYY-MM-DD)");
    err.statusCode = 400;
    throw err;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(journalDate)) {
    const err = new Error("journalDate debe ser YYYY-MM-DD");
    err.statusCode = 400;
    throw err;
  }

  const item = store.buildHistoryItem({ story, journalDate, birthdateId });
  const saved = await store.insert(DYNAMODB_TABLE, item);
  return success(201, saved, ACTION);
};

export const main = standardMiddleware(handler);
