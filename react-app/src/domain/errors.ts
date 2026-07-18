// Error class hierarchy.
//
// PHILOSOPHY NOTE: React has no opinion about errors outside the render tree.
// Error Boundaries only catch errors thrown *during rendering* — not in event
// handlers, not in async code. So idiomatic React apps build their own error
// taxonomy and decide per-error whether to (a) store it in state and render a
// fallback, or (b) rethrow during render so a Boundary catches it.
// Angular instead ships a global ErrorHandler + HTTP interceptors: the
// framework gives you the funnel, you fill in the branches.

export class AppError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = new.target.name; // keeps subclass names in stack traces
  }
}

/** The network itself failed (offline, DNS, CORS, server unreachable). */
export class NetworkError extends AppError {
  constructor(cause?: unknown) {
    super('Could not reach the book server. Is the mock API running on :3001?', cause);
  }
}

/** The server answered, but with a non-2xx status. */
export class HttpError extends AppError {
  constructor(public readonly status: number, message?: string) {
    super(message ?? `Request failed with HTTP ${status}`);
  }
}

export class NotFoundError extends HttpError {
  constructor(what = 'Resource') {
    super(404, `${what} was not found.`);
  }
}

/** Client-side validation failed before we ever touched the network. */
export class ValidationError extends AppError {
  constructor(public readonly fieldErrors: Record<string, string>) {
    super('Some fields are invalid.');
  }
}

/**
 * AbortController cancellations surface as DOMException('AbortError').
 * They are NOT failures — they mean "a newer request superseded this one".
 * Callers use this guard to swallow them silently.
 * (In Angular/RxJS this whole category disappears: switchMap unsubscribes the
 * stale request and no error ever reaches your code. See the Concept Translator.)
 */
export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError';
}
