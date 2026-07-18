// Global ErrorHandler — Angular's catch-all funnel.
//
// Registered once as a provider ({ provide: ErrorHandler, useClass: ... }),
// it receives EVERY unhandled error: template errors, lifecycle errors,
// unhandled promise rejections. Compare with React's Error Boundary, which
// (a) only catches RENDER-phase errors, and (b) is scoped to a component
// subtree — you place several boundaries to degrade sections independently.
// Angular trades that per-subtree granularity for a single guaranteed funnel;
// section-level fallback UI in Angular is your own state, not a framework
// primitive.

import { ErrorHandler, Injectable, NgZone, inject } from '@angular/core';
import { NotificationService } from '../services/notification.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly notifications = inject(NotificationService);
  private readonly zone = inject(NgZone);

  handleError(error: unknown): void {
    console.error('[GlobalErrorHandler]', error);
    const message = error instanceof Error ? error.message : 'Unexpected error';
    // ErrorHandler may run outside Angular's zone; re-enter it so the
    // notification banner actually renders. (A subtlety with no React
    // counterpart — React has no zone.)
    this.zone.run(() => this.notifications.show(message));
  }
}
