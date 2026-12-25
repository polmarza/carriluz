import { describe, expect, it } from 'vitest';
import { newDoc, Store, type Settings } from '../../src/store';

function memory(initial: Record<string, string> = {}, full = false): Storage {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      if (full) throw new Error('QuotaExceededError');
      map.set(k, v);
    },
    removeItem: (k) => void map.delete(k),
    clear: () => map.clear(),
  };
}

const defaults: Settings = { theme: 'light', lang: 'es', sound: true, lamp: true, current: '' };

describe('Store', () => {
  it('guarda, ordena por fecha y borra', () => {
    const store = new Store(memory());
    const a = { ...newDoc(), id: 'a', text: 'uno', updated: 1 };
    const b = { ...newDoc(), id: 'b', text: 'dos', updated: 2 };
    expect(store.save(a) && store.save(b)).toBe(true);
    expect(store.list().map((d) => d.id)).toEqual(['b', 'a']);
    expect(store.get('a')).toEqual(a);
    store.remove('a');
    expect(store.get('a')).toBeNull();
  });

  it('ignora registros ilegibles sin perder los demás', () => {
    const good = { ...newDoc(), id: 'ok', text: 'vivo' };
    const store = new Store(
      memory({
        'carriluz:doc:rota': '{',
        'carriluz:doc:nula': 'null',
        'carriluz:doc:ok': JSON.stringify(good),
        'carriluz:settings': 'no es json',
        ajena: 'x',
      }),
    );
    expect(store.list()).toEqual([good]);
    expect(store.settings(defaults)).toEqual(defaults);
  });

  it('avisa cuando no puede guardar', () => {
    expect(new Store(memory({}, true)).save(newDoc())).toBe(false);
    expect(new Store(null).save(newDoc())).toBe(false);
    expect(new Store(null).list()).toEqual([]);
  });

  it('descarta ajustes con valores inválidos', () => {
    const store = new Store(memory({ 'carriluz:settings': '{"theme":"rosa","lang":"en","sound":0}' }));
    expect(store.settings(defaults)).toEqual({ ...defaults, lang: 'en' });
  });
});
