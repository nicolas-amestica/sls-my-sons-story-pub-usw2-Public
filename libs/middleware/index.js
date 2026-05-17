import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import cors from "@middy/http-cors";
import { correlationIdMiddleware } from "./correlation-id.js";
import { loggerMiddleware } from "./logger.js";
import { errorHandlerMiddleware } from "./error-handler.js";
import { eventParserMiddleware } from "./event-parser.js";

const corsOrigins = () => {
  const fromEnv = process.env.CORS_ALLOWED_ORIGINS;
  if (fromEnv?.trim()) {
    return fromEnv.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return ["http://localhost:4200", "http://127.0.0.1:4200", "*"];
};

/**
 * @description Stack Middy alineado al portal (CORS, JSON, correlación, errores).
 */
export const standardMiddleware = (handler) => {
  return middy(handler)
    .use(correlationIdMiddleware())
    .use(loggerMiddleware())
    .use(
      httpJsonBodyParser({
        disableContentTypeError: true,
      })
    )
    .use(eventParserMiddleware())
    .use(
      cors({
        origins: corsOrigins(),
        headers:
          "Content-Type,Authorization,X-Correlation-Id,X-Amz-Date,X-Api-Key,X-Amz-Security-Token",
      })
    )
    .use(errorHandlerMiddleware());
};
