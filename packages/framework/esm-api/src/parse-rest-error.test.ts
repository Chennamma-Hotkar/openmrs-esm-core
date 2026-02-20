import { describe, it, expect } from 'vitest';
import { parseRestError } from './parse-rest-error';

describe('parseRestError', () => {
  it('handles ValidationException with globalErrors', () => {
    const error = {
      response: new Response(null, { status: 400 }),
      responseBody: {
        error: {
          globalErrors: [
            { code: 'error.name', message: 'Name is required' },
            { code: 'error.age', message: 'Age is invalid' },
          ],
        },
      },
    };
    expect(parseRestError(error)).toEqual(['Name is required', 'Age is invalid']);
  });

  it('handles ValidationException with fieldErrors', () => {
    const error = {
      response: new Response(null, { status: 400 }),
      responseBody: {
        error: {
          fieldErrors: {
            birthdate: [{ code: 'error.date', field: 'birthdate', message: 'Invalid date format' }],
            gender: [{ code: 'error.gender', field: 'gender', message: 'Gender is required' }],
          },
        },
      },
    };
    expect(parseRestError(error)).toEqual(['Invalid date format', 'Gender is required']);
  });

  it('handles ValidationException with both globalErrors and fieldErrors', () => {
    const error = {
      response: new Response(null, { status: 400 }),
      responseBody: {
        error: {
          globalErrors: [{ code: 'error.general', message: 'Validation failed' }],
          fieldErrors: {
            name: [{ code: 'error.name', field: 'name', message: 'Name too short' }],
          },
        },
      },
    };
    expect(parseRestError(error)).toEqual(['Validation failed', 'Name too short']);
  });

  it('handles standard exception with translatedMessage', () => {
    const error = {
      response: new Response(null, { status: 500 }),
      responseBody: {
        error: {
          message: 'Internal server error',
          translatedMessage: 'An error occurred on the server',
        },
      },
    };
    expect(parseRestError(error)).toEqual(['An error occurred on the server']);
  });

  it('falls back to message when no translatedMessage', () => {
    const error = {
      response: new Response(null, { status: 500 }),
      responseBody: { error: { message: 'Internal server error' } },
    };
    expect(parseRestError(error)).toEqual(['Internal server error']);
  });

  it('handles plain string responseBody', () => {
    const error = {
      response: new Response(null, { status: 503 }),
      responseBody: 'Service unavailable',
    };
    expect(parseRestError(error)).toEqual(['Service unavailable']);
  });

  it('returns empty array for null responseBody', () => {
    const error = { response: new Response(null, { status: 500 }), responseBody: null };
    expect(parseRestError(error)).toEqual([]);
  });

  it('returns empty array for unknown shape', () => {
    const error = { response: new Response(null, { status: 500 }), responseBody: {} };
    expect(parseRestError(error)).toEqual([]);
  });
});
