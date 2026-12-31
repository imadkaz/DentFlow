/** Error thrown for every non-2xx answer of the backend. `message` is the backend's `{message}`. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isValidation() {
    return this.status === 400;
  }
  get isUnauthorized() {
    return this.status === 401;
  }
  /** Trial is over / subscription unpaid: writes are blocked, reads still work. */
  get isSubscriptionRequired() {
    return this.status === 402;
  }
  get isForbidden() {
    return this.status === 403;
  }
  get isNotFound() {
    return this.status === 404;
  }
  get isConflict() {
    return this.status === 409;
  }
}

export function isApiError(e: unknown): e is ApiError {
  return e instanceof ApiError;
}

/** Text that is safe to show to a user. 5xx messages are never shown. */
export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status >= 500) return 'Something went wrong on our side. Please try again.';
    if (e.status === 402) return 'Your trial or subscription has ended. Renew your plan to make changes.';
    return e.message;
  }
  if (e instanceof TypeError) return 'Cannot reach the server. Check your connection.';
  return 'Unexpected error.';
}
