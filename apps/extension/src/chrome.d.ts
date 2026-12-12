interface ChromeStorageResult { [key: string]: unknown }
interface ChromeStorage {
  local: {
    get(key: string, callback: (result: ChromeStorageResult) => void): void;
  };
}
interface ChromeRuntime { openOptionsPage(): void }
declare const chrome: { storage: ChromeStorage; runtime: ChromeRuntime };
