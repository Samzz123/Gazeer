export class TypedEmitter {
  private listeners = new Map<string, Set<(payload: unknown) => void>>();

  on(event: string, cb: (payload: unknown) => void) {
    const set = this.listeners.get(event) ?? new Set<(payload: unknown) => void>();
    set.add(cb);
    this.listeners.set(event, set);
  }

  off(event: string, cb: (payload: unknown) => void) {
    this.listeners.get(event)?.delete(cb);
  }

  emit(event: string, payload: unknown) {
    this.listeners.get(event)?.forEach(cb => cb(payload));
  }
}
