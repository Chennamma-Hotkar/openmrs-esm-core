/** @module @category API */
import type { FetchError, FetchResponseJson } from './openmrs-fetch';

export interface RestApiGlobalError {
  code: string;
  message: string;
}

export interface RestApiFieldError {
  code: string;
  field: string;
  message: string;
}

/**
 * Parses a FetchError from an OpenMRS REST API call and returns
 * an array of human-readable error message strings.
 *
 * Handles two error shapes from the OpenMRS backend:
 * 1. ValidationException: { error: { globalErrors: [...], fieldErrors: {...} } }
 * 2. Standard exceptions: { error: { message: "...", translatedMessage: "..." } }
 *
 * Returns Array<string> so callers render each message as a separate
 * DOM element instead of joining with newline inside a div.
 *
 * @param error The FetchError thrown by openmrsFetch
 * @returns Array of error message strings
 * @category API
 */
export function parseRestError(error: FetchError): Array<string> {
  const messages: Array<string> = [];
  const body = error?.responseBody;

  if (!body || typeof body === 'string') {
    if (typeof body === 'string' && body.length > 0) {
      messages.push(body);
    }
    return messages;
  }

  // All OpenMRS REST errors are wrapped in an 'error' envelope
  const errorBody = (body as FetchResponseJson).error ?? body;

  // ValidationException shape
  if (Array.isArray(errorBody.globalErrors)) {
    for (const e of errorBody.globalErrors as Array<RestApiGlobalError>) {
      if (e?.message) messages.push(e.message);
    }
  }

  if (errorBody.fieldErrors && typeof errorBody.fieldErrors === 'object') {
    for (const fieldErrs of Object.values(errorBody.fieldErrors as Record<string, Array<RestApiFieldError>>)) {
      if (Array.isArray(fieldErrs)) {
        for (const e of fieldErrs) {
          if (e?.message) messages.push(e.message);
        }
      }
    }
  }

  // Standard exception shape
  if (messages.length === 0) {
    if (errorBody.translatedMessage && typeof errorBody.translatedMessage === 'string') {
      messages.push(errorBody.translatedMessage);
    } else if (errorBody.message && typeof errorBody.message === 'string') {
      messages.push(errorBody.message);
    }
  }

  return messages;
}
