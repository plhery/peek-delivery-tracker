import 'server-only';

/** A refusal of the API: `code` for the shop's program, and what to do about it in plain English for whoever reads its log. */
export class ShopApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string, readonly options: {
    /** The field of the request it is about. */
    field?: string;
    headers?: Record<string, string>;
    cause?: unknown;
  } = {}) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    this.name = 'ShopApiError';
  }

  body(): { error: { code: string; message: string; field?: string } } {
    return { error: { code: this.code, message: this.message, ...(this.options.field ? { field: this.options.field } : {}) } };
  }
}
