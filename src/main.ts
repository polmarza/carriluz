import { Editor } from './editor';
import { detectLang, texts, type Key } from './i18n';
import { Typewriter } from './sound';
import { docKey, newDoc, parseDoc, Store, type Doc, type Settings } from './store';
import { classify, countWords, fileName, titleOf } from './text';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const root = document.documentElement;
const app = $('app');
const scroller = $('scroller');
const field = $<HTMLTextAreaElement>('text');
const notes = $('notes');
const notesField = $<HTMLTextAreaElement>('notes-text');
const menu = $<HTMLDialogElement>('menu');

function openStorage(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

const store = new Store(openStorage());
const settings: Settings = store.settings({
  theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  lang: detectLang(navigator.language),
  sound: true,
  lamp: true,
  current: '',
});
let doc: Doc = store.get(settings.current) ?? store.list()[0] ?? newDoc();
settings.current = doc.id;

field.value = doc.text;
field.setSelectionRange(doc.caret, doc.caret);
notesField.value = doc.notes;

const sound = new Typewriter();
const editor = new Editor(app, scroller, field, $('mirror'));
const t = (key: Key) => texts[settings.lang][key];

// ── Guardado ──

let saveTimer = 0;
let dirty = false;

function changed(): void {
  dirty = true;
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(save, 300);
}

function save(): void {
  clearTimeout(saveTimer);
  doc.caret = field.selectionEnd;
  if (!dirty) return;
  doc.text = field.value;
  doc.notes = notesField.value;
  doc.updated = Date.now();
  const ok = store.save(doc);
  dirty = !ok;
  $('warning').hidden = ok;
}

function leave(): void {
  // La posición del cursor se guarda al salir, sin contarla como una edición.
  if (!dirty && doc.text && field.selectionEnd !== doc.caret && store.get(doc.id)) {
    doc.caret = field.selectionEnd;
    store.save(doc);
  }
  save();
}

addEventListener('pagehide', leave);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') leave();
});

addEventListener('storage', (event) => {
  // Otra pestaña ha cambiado el documento abierto.
  if (event.key === docKey(doc.id) && !dirty) {
    const fresh = parseDoc(event.newValue);
    if (fresh) show({ ...fresh, caret: Math.min(field.selectionEnd, fresh.text.length) });
  }
  if (menu.open) renderDocs();
});

// ── Documentos ──

function show(next: Doc): void {
  doc = next;
  previous = doc.text;
  field.value = doc.text;
  field.setSelectionRange(doc.caret, doc.caret);
  notesField.value = doc.notes;
  settings.current = doc.id;
  store.saveSettings(settings);
  updateCount();
  editor.sync(false);
}

function open(next: Doc): void {
  leave();
  show(next);
  menu.close();
  field.focus({ preventScroll: true });
}

function button(text: string, className: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.className = className;
  b.addEventListener('click', onClick);
  return b;
}

function renderDocs(asking = ''): void {
  const list = store.list();
  if (!list.some((d) => d.id === doc.id)) list.unshift(doc);
  $('docs').replaceChildren(
    ...list.map((d) => {
      const li = document.createElement('li');
      if (d.id === asking) {
        const ask = document.createElement('span');
        ask.className = 'ask';
        ask.textContent = t('deleteAsk');
        li.append(
          ask,
          button(t('delete'), 'choice danger', () => remove(d.id)),
          button(t('keep'), 'choice keep', () => {
            renderDocs();
            $('new').focus();
          }),
        );
        return li;
      }
      const title = titleOf(d.text) || t('untitled');
      const go = button(title, 'open', () => (d.id === doc.id ? menu.close() : open(d)));
      if (d.id === doc.id) go.setAttribute('aria-current', 'true');
      li.append(go);
      if (d.text || d.notes || list.length > 1) {
        const del = button('×', 'delete', () => {
          renderDocs(d.id);
          $('docs').querySelector<HTMLElement>('.keep')?.focus();
        });
        del.setAttribute('aria-label', t('deleteThis').replace('{title}', title));
        li.append(del);
      }
      return li;
    }),
  );
}

function remove(id: string): void {
  if (id === doc.id) {
    clearTimeout(saveTimer);
    dirty = false;
    store.remove(id);
    show(store.list()[0] ?? newDoc());
  } else {
    store.remove(id);
  }
  renderDocs();
  $('new').focus();
}

async function download(ext: 'txt' | 'md'): Promise<void> {
  const type = ext === 'md' ? 'text/markdown' : 'text/plain';
  const name = fileName(field.value, ext);
  // En móviles, la hoja de compartir permite elegir dónde guardarlo; en iOS instalado es lo fiable.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare) {
    const file = new File([field.value], name, { type: 'text/plain' });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
  }
  const url = URL.createObjectURL(new Blob([field.value], { type: `${type};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// ── Escritura ──

let previous = field.value;
let wrapped = false;
let countTimer = 0;
editor.onWrap = () => (wrapped = true);

field.addEventListener('input', () => {
  const stroke = classify(previous, field.value);
  previous = field.value;
  wrapped = false;
  editor.sync();
  if (stroke) {
    sound.play(stroke);
    if (wrapped && (stroke === 'key' || stroke === 'space')) sound.play('feed');
  }
  app.classList.add('writing');
  clearTimeout(countTimer);
  countTimer = window.setTimeout(updateCount, 80);
  changed();
});
notesField.addEventListener('input', changed);

for (const type of ['pointermove', 'pointerdown']) {
  addEventListener(type, () => app.classList.remove('writing'), { passive: true });
}
for (const type of ['keydown', 'pointerup']) addEventListener(type, () => sound.wake());

// Tocar cualquier zona vacía del papel lleva al final del texto.
scroller.addEventListener('click', (event) => {
  if (event.target === field) return;
  field.focus({ preventScroll: true });
  field.setSelectionRange(field.value.length, field.value.length);
});

// ── Interfaz ──

function updateCount(): void {
  const n = countWords(field.value);
  $('count').textContent = `${n.toLocaleString(settings.lang)} ${t(n === 1 ? 'word' : 'words')}`;
}

function render(): void {
  root.lang = settings.lang;
  root.dataset.theme = settings.theme;
  root.dataset.lamp = settings.lamp ? 'on' : 'off';
  sound.enabled = settings.sound;
  $('lamp').setAttribute('aria-pressed', String(settings.lamp));
  $('sound').setAttribute('aria-pressed', String(settings.sound));
  for (const el of document.querySelectorAll<HTMLElement>('[data-text]')) {
    el.textContent = t(el.dataset.text as Key);
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-label]')) {
    const label = t(el.dataset.label as Key);
    el.setAttribute('aria-label', label);
    if (el instanceof HTMLButtonElement) el.title = label;
  }
  for (const el of document.querySelectorAll<HTMLTextAreaElement>('[data-hint]')) {
    el.placeholder = t(el.dataset.hint as Key);
  }
  for (const input of document.querySelectorAll<HTMLInputElement>('#menu input')) {
    input.checked = settings[input.name as 'theme' | 'lang'] === input.value;
  }
  $('warning').textContent = t('saveError');
  const paper = getComputedStyle(root).getPropertyValue(settings.lamp ? '--dusk' : '--day').trim();
  document.querySelector('meta[name=theme-color]')!.setAttribute('content', paper);
  updateCount();
  if (menu.open) renderDocs();
}

function set(patch: Partial<Settings>): void {
  Object.assign(settings, patch);
  store.saveSettings(settings);
  render();
}

function toggleNotes(on: boolean): void {
  notes.hidden = !on;
  $('notes-open').setAttribute('aria-expanded', String(on));
  (on ? notesField : field).focus({ preventScroll: true });
}

$('lamp').addEventListener('click', () => set({ lamp: !settings.lamp }));
$('sound').addEventListener('click', () => {
  set({ sound: !settings.sound });
  sound.play('key');
});
$('notes-open').addEventListener('click', () => toggleNotes(notes.hidden !== false));
$('notes-close').addEventListener('click', () => toggleNotes(false));
notes.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') toggleNotes(false);
});

$('menu-open').addEventListener('click', () => {
  save();
  renderDocs();
  menu.showModal();
});
$('menu-close').addEventListener('click', () => menu.close());
menu.addEventListener('click', (event) => {
  if (event.target === menu && event.clientX < menu.getBoundingClientRect().left) menu.close();
});
menu.addEventListener('change', (event) => {
  const input = event.target as HTMLInputElement;
  set({ [input.name]: input.value });
});
$('new').addEventListener('click', () => {
  if (field.value || notesField.value) open(newDoc());
  else menu.close();
});
$('save-txt').addEventListener('click', () => void download('txt'));
$('save-md').addEventListener('click', () => void download('md'));

render();
if (!store.saveSettings(settings)) $('warning').hidden = false;
if (!matchMedia('(pointer: coarse)').matches) field.focus({ preventScroll: true });

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/sw.js').catch(() => {});
}
// Pide al navegador que no borre los textos cuando le falte espacio.
field.addEventListener('input', () => void navigator.storage?.persist?.().catch(() => {}), { once: true });
