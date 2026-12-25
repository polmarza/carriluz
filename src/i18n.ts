const es = {
  write: 'Texto',
  placeholder: 'Empieza a escribir',
  word: 'palabra',
  words: 'palabras',
  lamp: 'Lámpara',
  sound: 'Sonido',
  notes: 'Notas',
  notesHint: 'Ideas, nombres, lo que venga después. No se descargan con el texto.',
  menu: 'Menú',
  close: 'Cerrar',
  documents: 'Documentos',
  newDoc: 'Nuevo documento',
  untitled: 'Sin título',
  delete: 'Borrar',
  deleteThis: 'Borrar «{title}»',
  deleteAsk: '¿Borrarlo para siempre?',
  keep: 'Conservar',
  download: 'Descargar texto',
  settings: 'Ajustes',
  paper: 'Papel',
  light: 'Claro',
  dark: 'Oscuro',
  language: 'Idioma',
  local: 'Tus textos se guardan solo en este navegador. Descarga los que no quieras perder.',
  saveError: 'Este navegador no está guardando el texto. Descárgalo antes de cerrar.',
};

const en: typeof es = {
  write: 'Text',
  placeholder: 'Start writing',
  word: 'word',
  words: 'words',
  lamp: 'Lamp',
  sound: 'Sound',
  notes: 'Notes',
  notesHint: 'Ideas, names, whatever comes next. Not included when you download the text.',
  menu: 'Menu',
  close: 'Close',
  documents: 'Documents',
  newDoc: 'New document',
  untitled: 'Untitled',
  delete: 'Delete',
  deleteThis: 'Delete “{title}”',
  deleteAsk: 'Delete it for good?',
  keep: 'Keep',
  download: 'Download text',
  settings: 'Settings',
  paper: 'Paper',
  light: 'Light',
  dark: 'Dark',
  language: 'Language',
  local: 'Your writing is stored only in this browser. Download anything you want to keep safe.',
  saveError: 'This browser is not saving your text. Download it before you close.',
};

export type Lang = 'es' | 'en';
export type Key = keyof typeof es;

export const texts: Record<Lang, typeof es> = { es, en };

export function detectLang(language: string): Lang {
  return language.toLowerCase().startsWith('es') ? 'es' : 'en';
}
