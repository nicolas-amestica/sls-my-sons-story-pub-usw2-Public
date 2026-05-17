/**
 * @description Propaga X-Correlation-Id para trazabilidad entre Lambda y cliente.
 */
export const correlationIdMiddleware = () => {
  const before = async (request) => {
    const correlationId =
      request.event.headers?.["X-Correlation-Id"] ||
      request.event.headers?.["x-correlation-id"] ||
      `cid-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    request.context.correlationId = correlationId;
  };

  const after = async (request) => {
    if (request.response) {
      request.response.headers = {
        ...request.response.headers,
        "X-Correlation-Id": request.context.correlationId,
      };
    }
  };

  return { before, after };
};
