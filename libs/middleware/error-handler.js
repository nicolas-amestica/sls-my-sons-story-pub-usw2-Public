import { unsuccessful } from "../../helpers/responses.js";

/**
 * @description Convierte errores con statusCode en respuestas HTTP JSON uniformes.
 */
export const errorHandlerMiddleware = () => {
  const onError = async (request) => {
    const { error, context } = request;
    const statusCode = error.statusCode || error.status || 500;
    request.response = unsuccessful(
      statusCode,
      {
        message: error.message,
        code: error.code,
        correlationId: context.correlationId,
      },
      context.functionName || "Unknown Action"
    );
  };
  return { onError };
};
