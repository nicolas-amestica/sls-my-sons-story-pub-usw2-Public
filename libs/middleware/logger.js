/**
 * @description Logging básico de inicio/fin de petición HTTP.
 */
export const loggerMiddleware = () => {
  const before = async (request) => {
    const { event, context } = request;
    console.log("REQUEST START", {
      correlationId: context.correlationId,
      path: event.rawPath || event.path,
      method: event.requestContext?.http?.method,
    });
    request.context.startTime = Date.now();
  };

  const after = async (request) => {
    console.log("REQUEST END", {
      correlationId: request.context.correlationId,
      statusCode: request.response?.statusCode,
      durationMs: Date.now() - request.context.startTime,
    });
  };

  const onError = async (request) => {
    console.error("REQUEST ERROR", {
      correlationId: request.context.correlationId,
      error: request.error?.message,
      durationMs: Date.now() - request.context.startTime,
    });
  };

  return { before, after, onError };
};
