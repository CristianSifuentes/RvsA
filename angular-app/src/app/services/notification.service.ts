// A tiny signal-backed service the GlobalErrorHandler writes into and the
// AppComponent template reads from. This is the idiomatic Angular shape for
// "global UI state": a root singleton with a signal, delivered by DI.

import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly messageSig = signal<string | null>(null);
  readonly message = this.messageSig.asReadonly();

  show(message: string): void {
    this.messageSig.set(message);
  }

  dismiss(): void {
    this.messageSig.set(null);
  }
}
