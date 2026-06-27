type InvokeHandler = (args?: unknown, options?: unknown) => unknown | Promise<unknown>;

export type UnlistenFn = () => void | Promise<void>;

export interface Event<T = unknown> {
  event: string;
  id: number;
  payload: T;
}

export interface InvokeCall {
  cmd: string;
  args?: unknown;
  options?: unknown;
}

const DEFAULT_OPEN_PATH = "/tmp/open-tv-test-input";
const DEFAULT_SAVE_PATH = "/tmp/open-tv-test-output";

let nextEventId = 1;
let nextCallbackId = 1;
const listeners = new Map<number, { event: string; handler: (event: Event) => void }>();
const invokeCalls: InvokeCall[] = [];
const invokeHandlers = new Map<string, InvokeHandler>();

export class Channel<T = unknown> {
  id: number;

  constructor(public onmessage: (message: T) => void = () => undefined) {
    this.id = nextCallbackId++;
  }

  toJSON() {
    return `__CHANNEL__:${this.id}`;
  }
}

export function resetTauriMocks() {
  nextEventId = 1;
  nextCallbackId = 1;
  listeners.clear();
  invokeCalls.length = 0;
  invokeHandlers.clear();
  installDefaultInvokeHandlers();
}

export function setTauriInvokeMock(cmd: string, valueOrHandler: unknown | InvokeHandler) {
  invokeHandlers.set(
    cmd,
    typeof valueOrHandler === "function" ? (valueOrHandler as InvokeHandler) : () => valueOrHandler,
  );
}

export function getTauriInvokeCalls() {
  return [...invokeCalls];
}

export function getTauriInvokeCallsFor(cmd: string) {
  return invokeCalls.filter((call) => call.cmd === cmd);
}

export function emitTauriEvent<T = unknown>(event: string, payload: T) {
  for (const [id, listener] of listeners) {
    if (listener.event === event) {
      listener.handler({ event, id, payload });
    }
  }
}

export async function invoke<T = unknown>(
  cmd: string,
  args?: Record<string, unknown>,
  options?: unknown,
): Promise<T> {
  invokeCalls.push({ cmd, args, options });
  const handler = invokeHandlers.get(cmd);

  if (!handler) {
    return undefined as T;
  }

  return (await handler(args, options)) as T;
}

export async function listen<T = unknown>(
  event: string,
  handler: (event: Event<T>) => void,
): Promise<UnlistenFn> {
  const id = nextEventId++;
  listeners.set(id, { event, handler: handler as (event: Event) => void });
  invokeCalls.push({
    cmd: "plugin:event|listen",
    args: { event, eventId: id },
  });

  return async () => {
    listeners.delete(id);
    invokeCalls.push({
      cmd: "plugin:event|unlisten",
      args: { event, eventId: id },
    });
  };
}

export async function once<T = unknown>(
  event: string,
  handler: (event: Event<T>) => void,
): Promise<UnlistenFn> {
  const unlisten = await listen<T>(event, (eventData) => {
    void unlisten();
    handler(eventData);
  });

  return unlisten;
}

export async function emit<T = unknown>(event: string, payload?: T) {
  emitTauriEvent(event, payload);
}

export async function emitTo<T = unknown>(_target: unknown, event: string, payload?: T) {
  emitTauriEvent(event, payload);
}

export async function open(targetOrOptions?: unknown): Promise<string | null | void> {
  if (typeof targetOrOptions === "string") {
    await invoke("plugin:shell|open", { path: targetOrOptions });
    return;
  }

  return invoke<string | null>("plugin:dialog|open", { options: targetOrOptions ?? {} });
}

export async function save(options?: unknown): Promise<string | null> {
  return invoke<string | null>("plugin:dialog|save", { options: options ?? {} });
}

export async function writeText(text: string, opts?: unknown): Promise<void> {
  await invoke("plugin:clipboard-manager|write_text", { text, opts });
}

export async function readText(): Promise<string> {
  return invoke<string>("plugin:clipboard-manager|read_text");
}

export async function clear(): Promise<void> {
  await invoke("plugin:clipboard-manager|clear");
}

export async function isPermissionGranted(): Promise<boolean> {
  return invoke<boolean>("plugin:notification|is_permission_granted");
}

export async function requestPermission(): Promise<"granted" | "denied" | "default"> {
  return invoke<"granted" | "denied" | "default">("plugin:notification|request_permission");
}

export async function sendNotification(options: string | { title: string; body?: string }): Promise<void> {
  await invoke("plugin:notification|notify", { options });
}

export async function getVersion(): Promise<string> {
  return invoke<string>("plugin:app|version");
}

export async function getName(): Promise<string> {
  return invoke<string>("plugin:app|name");
}

export async function getTauriVersion(): Promise<string> {
  return invoke<string>("plugin:app|tauri_version");
}

export async function publicDir(): Promise<string> {
  return invoke<string>("plugin:path|resolve_directory", { directory: "public" });
}

export function getCurrentWebview() {
  return {
    label: "main",
    async setZoom(scaleFactor: number) {
      await invoke("plugin:webview|set_webview_zoom", { label: "main", scaleFactor });
    },
  };
}

export function transformCallback(callback: (...args: unknown[]) => unknown): number {
  const id = nextCallbackId++;
  (window as unknown as { [key: string]: unknown })[`_${id}`] = callback;
  return id;
}

export function installTauriMocks() {
  resetTauriMocks();
}

function installDefaultInvokeHandlers() {
  setTauriInvokeMock("is_container", false);
  setTauriInvokeMock("get_settings", {
    use_stream_caching: true,
    default_view: 0,
    volume: 100,
    refresh_on_start: false,
    restream_port: 3000,
    enable_tray_icon: true,
    zoom: 100,
    default_sort: 0,
    enable_hwdec: true,
    always_ask_save: false,
    enable_gpu: false,
  });
  setTauriInvokeMock("get_sources", []);
  setTauriInvokeMock("get_epg_ids", []);
  setTauriInvokeMock("get_network_info", {
    port: 3000,
    local_ips: ["127.0.0.1"],
    wan_ip: ["203.0.113.1"],
  });
  setTauriInvokeMock("get_all_expiries", {});
  setTauriInvokeMock("get_episodes", []);
  setTauriInvokeMock("get_epg", []);
  setTauriInvokeMock("search", []);
  setTauriInvokeMock("source_name_exists", false);
  setTauriInvokeMock("group_exists", false);
  setTauriInvokeMock("group_auto_complete", []);
  setTauriInvokeMock("channel_exists", false);
  setTauriInvokeMock("group_not_empty", false);
  setTauriInvokeMock("plugin:app|version", "0.0.0-test");
  setTauriInvokeMock("plugin:app|name", "Open TV Test");
  setTauriInvokeMock("plugin:app|tauri_version", "2.0.0-test");
  setTauriInvokeMock("plugin:dialog|open", (args?: unknown) => {
    const options = (args as { options?: { multiple?: boolean; directory?: boolean } } | undefined)?.options;
    if (options?.multiple) return [];
    return options?.directory ? `${DEFAULT_OPEN_PATH}-directory` : DEFAULT_OPEN_PATH;
  });
  setTauriInvokeMock("plugin:dialog|save", () => DEFAULT_SAVE_PATH);
  setTauriInvokeMock("plugin:shell|open", undefined);
  setTauriInvokeMock("plugin:clipboard-manager|write_text", undefined);
  setTauriInvokeMock("plugin:clipboard-manager|read_text", "");
  setTauriInvokeMock("plugin:clipboard-manager|clear", undefined);
  setTauriInvokeMock("plugin:notification|is_permission_granted", true);
  setTauriInvokeMock("plugin:notification|request_permission", "granted");
  setTauriInvokeMock("plugin:notification|notify", undefined);
  setTauriInvokeMock("plugin:path|resolve_directory", "/tmp");
}

installTauriMocks();
