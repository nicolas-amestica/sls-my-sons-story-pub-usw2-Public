import winston from "winston";

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.json(),
  transports: [new winston.transports.Console()],
});

const shouldLogResponseBody = (debugFlag) =>
  debugFlag !== undefined ? debugFlag : process.env.LOG_RESPONSE_BODIES === "true";

function buildResponse(statusCode, body, status, debug) {
  if (shouldLogResponseBody(debug)) logger.info(body);
  const content = JSON.parse(
    JSON.stringify(body, (_key, value) => (typeof value === "bigint" ? value.toString() : value))
  );
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state: status, ...content }),
    isBase64Encoded: false,
  };
}

export function success(code, body, action, params, debug) {
  const response = {
    metadata: {
      statusCode: code,
      action,
      count: body.Count,
      scannedCount: body.ScannedCount,
      queryParams: { ...params },
      consumedCapacity: body.ConsumedCapacity?.CapacityUnits ?? null,
      lastEvaluatedKey: body.LastEvaluatedKey || null,
    },
    data: body.Item ? body.Item : body.Attributes || body.Items || body,
  };
  return buildResponse(code, response, true, debug);
}

export function unsuccessful(code, err, action) {
  const response = {
    metadata: { action, statusCode: err?.code },
    data: {
      message: err?.message ?? "Error",
      code: err?.code,
      correlationId: err?.correlationId,
    },
  };
  return buildResponse(code, response, false, false);
}
