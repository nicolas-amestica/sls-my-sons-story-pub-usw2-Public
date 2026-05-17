/**
 * @param {Object} event - Evento HTTP API
 * @returns {Object}
 */
export const parseEventBody = (event) => {
  if (!event.body) return {};

  let body = event.body;
  if (event.isBase64Encoded && typeof body === "string") {
    body = Buffer.from(body, "base64").toString("utf-8");
  }
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
};
