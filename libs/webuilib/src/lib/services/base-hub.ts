import { Inject, Injectable, InjectionToken, OnDestroy, Optional, signal } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState, IHttpConnectionOptions } from '@microsoft/signalr';
import { Observable } from 'rxjs';

export const HUB_URL = new InjectionToken<string>('HUB_URL');
export const HUB_CONNECTION_OPTIONS = new InjectionToken<IHttpConnectionOptions>('HUB_CONNECTION_OPTIONS');

/** Hosts supply connection options; credentials are never stored in the library. */
@Injectable()
export class BaseHub implements OnDestroy {
  readonly connected = signal(false);
  protected readonly connection: HubConnection;
  private readonly cleanups = new Set<() => void>();
  private starting?: Promise<void>;
  // Constructor arguments also support manually constructed, host-specific hubs.
  // eslint-disable-next-line
  constructor(@Inject(HUB_URL) url: string, @Optional() @Inject(HUB_CONNECTION_OPTIONS) options: IHttpConnectionOptions | null = {}) {
    this.connection = new HubConnectionBuilder().withUrl(url, options ?? {}).withAutomaticReconnect().build();
    this.connection.onreconnecting(() => this.connected.set(false));
    this.connection.onreconnected(() => this.connected.set(true));
    this.connection.onclose(() => this.connected.set(false));
  }
  start(): Promise<void> {
    if (this.starting) return this.starting;
    if (this.connection.state === HubConnectionState.Connected) return Promise.resolve();
    this.starting = this.connection.start().then(() => { this.connected.set(true); }).finally(() => { this.starting = undefined; });
    return this.starting;
  }
  async stop(): Promise<void> {
    for (const cleanup of [...this.cleanups]) cleanup();
    try { await this.connection.stop(); } finally { this.connected.set(false); }
  }
  on<T extends unknown[]>(event: string): Observable<T> {
    return new Observable<T>(subscriber => {
      const handler = (...args: T) => subscriber.next(args);
      let active = true;
      const cleanup = () => {
        if (!active) return;
        active = false;
        this.connection.off(event, handler);
        this.cleanups.delete(cleanup);
        subscriber.complete();
      };
      this.cleanups.add(cleanup);
      this.connection.on(event, handler);
      return cleanup;
    });
  }
  invoke<T>(method: string, ...args: unknown[]): Promise<T> { return this.connection.invoke<T>(method, ...args); }
  ngOnDestroy(): void { void this.stop().catch(() => undefined); }
}
export { BaseHub as PbhBaseHub };
