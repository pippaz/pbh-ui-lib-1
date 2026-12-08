import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';
import { BaseHub } from './base-hub';

describe('BaseHub', () => {
  let connection: {
    state: HubConnectionState;
    start: jest.Mock;
    stop: jest.Mock;
    on: jest.Mock;
    off: jest.Mock;
    onclose: jest.Mock;
    onreconnecting: jest.Mock;
    onreconnected: jest.Mock;
    invoke: jest.Mock;
  };
  beforeEach(() => {
    connection = {
      state: HubConnectionState.Disconnected,
      start: jest.fn().mockResolvedValue(undefined), stop: jest.fn().mockResolvedValue(undefined),
      on: jest.fn(), off: jest.fn(), onclose: jest.fn(), onreconnecting: jest.fn(), onreconnected: jest.fn(),
      invoke: jest.fn().mockResolvedValue('result'),
    };
    jest.spyOn(HubConnectionBuilder.prototype, 'build').mockReturnValue(connection as unknown as HubConnection);
  });
  afterEach(() => jest.restoreAllMocks());
  it('shares concurrent starts and tracks close/reconnection state', async () => {
    const hub = new BaseHub('https://example.com/hub');
    const first = hub.start();
    expect(hub.start()).toBe(first);
    await first;
    expect(connection.start).toHaveBeenCalledTimes(1);
    expect(hub.connected()).toBe(true);
    connection.onreconnecting.mock.calls[0][0]();
    expect(hub.connected()).toBe(false);
    connection.onreconnected.mock.calls[0][0]();
    expect(hub.connected()).toBe(true);
    await hub.stop();
    expect(hub.connected()).toBe(false);
  });
  it('unregisters events on unsubscribe and completes events on stop', async () => {
    const hub = new BaseHub('https://example.com/hub');
    const next = jest.fn();
    const complete = jest.fn();
    const subscription = hub.on<[string]>('change').subscribe({ next, complete });
    connection.on.mock.calls[0][1]('value');
    expect(next).toHaveBeenCalledWith(['value']);
    subscription.unsubscribe();
    expect(connection.off).toHaveBeenCalledWith('change', connection.on.mock.calls[0][1]);
    hub.on<[number]>('count').subscribe({ complete });
    await hub.stop();
    expect(complete).toHaveBeenCalledTimes(1);
    expect(connection.off).toHaveBeenCalledTimes(2);
    expect(await hub.invoke<string>('echo', 'a')).toBe('result');
    expect(connection.invoke).toHaveBeenCalledWith('echo', 'a');
  });
});
