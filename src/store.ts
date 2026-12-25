export interface Doc {
  id: string;
  text: string;
  notes: string;
  caret: number;
  created: number;
  updated: number;
}

export interface Settings {
  theme: 'light' | 'dark';
  lang: 'es' | 'en';
  sound: boolean;
  lamp: boolean;
  current: string;
}

const DOC = 'carriluz:doc:';
const SETTINGS = 'carriluz:settings';

export const docKey = (id: string) => DOC + id;

export function newDoc(): Doc {
  const now = Date.now();
  // Sin crypto.randomUUID: no existe al abrir la app por IP local, como al probarla en un móvil.
  const id = now.toString(36) + Math.random().toString(36).slice(2, 8);
  return { id, text: '', notes: '', caret: 0, created: now, updated: now };
}

export function parseDoc(raw: string | null): Doc | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<Doc> | null;
    if (!d || typeof d.id !== 'string' || typeof d.text !== 'string') return null;
    return {
      id: d.id,
      text: d.text,
      notes: typeof d.notes === 'string' ? d.notes : '',
      caret: Number(d.caret) || 0,
      created: Number(d.created) || 0,
      updated: Number(d.updated) || 0,
    };
  } catch {
    return null;
  }
}

/** Cada función devuelve un valor seguro si el navegador no permite guardar. */
export class Store {
  constructor(private storage: Storage | null) {}

  private keys(): string[] {
    try {
      const s = this.storage;
      if (!s) return [];
      return Array.from({ length: s.length }, (_, i) => s.key(i) ?? '');
    } catch {
      return [];
    }
  }

  private read(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  private write(key: string, value: string): boolean {
    try {
      if (!this.storage) return false;
      this.storage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  list(): Doc[] {
    return this.keys()
      .filter((k) => k.startsWith(DOC))
      .map((k) => parseDoc(this.read(k)))
      .filter((d): d is Doc => d !== null)
      .sort((a, b) => b.updated - a.updated);
  }

  get(id: string): Doc | null {
    return parseDoc(this.read(docKey(id)));
  }

  save(doc: Doc): boolean {
    return this.write(docKey(doc.id), JSON.stringify(doc));
  }

  remove(id: string): void {
    try {
      this.storage?.removeItem(docKey(id));
    } catch {
      /* sin almacenamiento no hay nada que borrar */
    }
  }

  settings(defaults: Settings): Settings {
    try {
      const s = JSON.parse(this.read(SETTINGS) ?? '{}') as Partial<Settings>;
      return {
        theme: s.theme === 'dark' || s.theme === 'light' ? s.theme : defaults.theme,
        lang: s.lang === 'es' || s.lang === 'en' ? s.lang : defaults.lang,
        sound: typeof s.sound === 'boolean' ? s.sound : defaults.sound,
        lamp: typeof s.lamp === 'boolean' ? s.lamp : defaults.lamp,
        current: typeof s.current === 'string' ? s.current : defaults.current,
      };
    } catch {
      return defaults;
    }
  }

  saveSettings(settings: Settings): boolean {
    return this.write(SETTINGS, JSON.stringify(settings));
  }
}
