import * as ZvenoAI from "../api/index.js";
import type * as core from "../core/index.js";
import { ZvenoAIError } from "./ZvenoAIError.js";

/** Picks the error class by the HTTP status, whichever statuses the method declares. */
export function errorForStatus(statusCode: number, body: unknown, rawResponse: core.RawResponse): ZvenoAIError {
    switch (statusCode) {
        case 400:
            return new ZvenoAI.BadRequestError(body, rawResponse);
        case 401:
            return new ZvenoAI.UnauthorizedError(body, rawResponse);
        case 403:
            return new ZvenoAI.ForbiddenError(body, rawResponse);
        case 404:
            return new ZvenoAI.NotFoundError(body, rawResponse);
        case 413:
            return new ZvenoAI.ContentTooLargeError(body, rawResponse);
        case 429:
            return new ZvenoAI.TooManyRequestsError(body, rawResponse);
        case 502:
            return new ZvenoAI.BadGatewayError(body, rawResponse);
        case 503:
            return new ZvenoAI.ServiceUnavailableError(body, rawResponse);
    }
    if (typeof body === "object" && body !== null) {
        const response = body as ZvenoAI.ErrorResponse;
        switch (statusCode) {
            case 402:
                return new ZvenoAI.PaymentRequiredError(response, rawResponse);
            case 408:
                return new ZvenoAI.RequestTimeoutError(response, rawResponse);
            case 409:
                return new ZvenoAI.ConflictError(response, rawResponse);
            case 416:
                return new ZvenoAI.RangeNotSatisfiableError(response, rawResponse);
            case 500:
                return new ZvenoAI.InternalServerError(response, rawResponse);
        }
    }
    return new ZvenoAIError({ statusCode, body, rawResponse });
}
