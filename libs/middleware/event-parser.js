import { parseEventBody } from "../../helpers/event-parser.js";

/**
 * @description Expone body y path/query en el event para los handlers.
 */
export const eventParserMiddleware = () => {
  const before = async (request) => {
    const { event } = request;
    event.body = parseEventBody(event);
    event.pathParams = event.pathParameters || {};
    event.queryParams = event.queryStringParameters || {};
  };
  return { before };
};
