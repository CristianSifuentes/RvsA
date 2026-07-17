// Same error hierarchy as the React app — but notice what is MISSING:
// there is no isAbortError() helper here. RxJS switchMap cancels stale
// requests by unsubscribing, and an unsubscribed observable simply never
// emits — cancellation is silent by design, so no "was this an abort?"
// branch ever exists in Angular code.

export class AppError extends Error {
  // `override` because ES2022's Error already declares `cause` — a lib-target
  // subtlety the React app (targeting ES2020) never hits.
  constructor(message: string, public override readonly cause?: unknown) {
    super(message);
    this.name = new.target.name;
  }
}

/** The network itself failed (offline, DNS, CORS, server unreachable). */
export class NetworkError extends AppError {
  constructor(cause?: unknown) {
    super('Could not reach the book server. Is the mock API running on :3001?', cause);
  }
}

/** The server answered, but with a non-2xx status. */
export class HttpFailureError extends AppError {
  constructor(public readonly status: number, message?: string) {
    super(message ?? `Request failed with HTTP ${status}`);
  }
}

export class NotFoundError extends HttpFailureError {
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
