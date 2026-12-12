import type { DwellTarget } from './types';

export class RegionMapper {
  constructor(private targets = new Map<string, DwellTarget>()) {}

  register(id: string, element: HTMLElement) {
    this.targets.set(id, { id, element, startedAt: null, progress: 0, fired: false });
  }

  unregister(id: string) { this.targets.delete(id); }

  resolve(x: number, y: number): DwellTarget | null {
    let result: DwellTarget | null = null;
    let bestArea = Infinity;
    for (const target of this.targets.values()) {
      const rect = target.element.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        const area = rect.width * rect.height;
        if (area < bestArea) { result = target; bestArea = area; }
      }
    }
    return result;
  }

  resolveDom(x: number, y: number): HTMLElement | null {
    const selector = 'a[href],button,input,select,textarea,summary,[role=button],[role=link],[role=menuitem],[tabindex]:not([tabindex="-1"]),[onclick]';
    const element = document.elementFromPoint(x, y);
    return element?.closest<HTMLElement>(selector) ?? null;
  }
}
