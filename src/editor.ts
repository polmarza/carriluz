interface Point {
  x: number;
  y: number;
}

/** Coloca el papel, el carrito y la luz según dónde está el cursor del textarea. */
export class Editor {
  /** Cambio de línea sin pulsar Intro: el texto ha saltado solo al llegar al margen. */
  onWrap: () => void = () => {};

  private paragraphs: string[] = [];
  private line = 0;
  private frame = 0;
  private pointerDown = false;
  private reduced = matchMedia('(prefers-reduced-motion: reduce)');

  constructor(
    private app: HTMLElement,
    private scroller: HTMLElement,
    private field: HTMLTextAreaElement,
    private mirror: HTMLElement,
  ) {
    document.addEventListener('selectionchange', () => this.caretMoved());
    // Firefox y Safari antiguos no avisan del cursor de un textarea con selectionchange en document.
    field.addEventListener('keyup', () => this.caretMoved());
    field.addEventListener('focus', () => this.caretMoved());

    const release = () => {
      if (!this.pointerDown) return;
      this.pointerDown = false;
      // El navegador coloca el cursor después de soltar.
      setTimeout(() => this.caretMoved());
    };
    scroller.addEventListener('pointerdown', () => (this.pointerDown = true));
    addEventListener('pointerup', release);
    addEventListener('pointercancel', () => (this.pointerDown = false));

    const read = () => this.setReading(true);
    scroller.addEventListener('wheel', read, { passive: true });
    scroller.addEventListener('touchmove', read, { passive: true });

    const resize = () => this.layout();
    addEventListener('resize', resize);
    visualViewport?.addEventListener('resize', resize);
    visualViewport?.addEventListener('scroll', resize);
    void document.fonts.ready.then(resize);
    document.fonts.addEventListener('loadingdone', resize);
    this.layout();
  }

  /** Vuelve a medir la pantalla: tamaño de ventana, giro del móvil o teclado táctil. */
  layout(): void {
    const vv = visualViewport;
    const zoomed = vv !== null && vv.scale > 1.01;
    const height = Math.round(!vv || zoomed ? innerHeight : vv.height);
    const top = !vv || zoomed ? 0 : Math.max(0, Math.round(vv.offsetTop));
    const root = document.documentElement.style;
    root.setProperty('--vh', `${height}px`);
    root.setProperty('--top', `${top}px`);
    // Con el teclado del móvil abierto, el carril baja para dejar sitio a las líneas anteriores.
    root.setProperty('--rail', `${Math.round(height * (height < 520 ? 0.84 : 0.66))}px`);
    // Con el teclado abierto en horizontal apenas queda sitio.
    this.app.classList.toggle('short', height < 300);
    this.sync(false);
  }

  /** El texto ha cambiado: actualiza el espejo y realinea. */
  sync(animate = true): void {
    this.updateMirror();
    this.align(animate);
  }

  setReading(on: boolean): void {
    if (on) cancelAnimationFrame(this.frame);
    this.app.classList.toggle('reading', on);
  }

  private caretMoved(): void {
    if (document.activeElement !== this.field || this.pointerDown) return;
    // Mientras se selecciona, el papel no se mueve bajo el dedo o el ratón.
    if (this.field.selectionStart !== this.field.selectionEnd) return;
    const key = `${this.field.selectionStart}:${this.field.value.length}`;
    if (key === this.lastCaret) return;
    this.align(true);
  }

  private lastCaret = '';

  private align(animate: boolean): void {
    const { selectionEnd, value } = this.field;
    this.lastCaret = `${selectionEnd}:${value.length}`;
    this.setReading(false);
    const caret = this.caretPoint(selectionEnd);
    const root = document.documentElement.style;
    const changedLine = Math.abs(caret.y - this.line) > 1;
    this.app.classList.toggle('jump', !animate);
    this.app.classList.toggle('sweep', animate && changedLine);
    root.setProperty('--x', `${caret.x.toFixed(1)}px`);
    if (animate && caret.y > this.line + 1) this.onWrap();
    this.line = caret.y;
    this.scrollTo(caret.y, animate);
  }

  private scrollTo(target: number, animate: boolean): void {
    cancelAnimationFrame(this.frame);
    const from = this.scroller.scrollTop;
    if (!animate || this.reduced.matches || Math.abs(target - from) < 1) {
      this.scroller.scrollTop = target;
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / 180));
      this.scroller.scrollTop = from + (target - from) * (1 - (1 - p) ** 3);
      if (p < 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  /** Solo se tocan los párrafos que cambian: en textos largos, rehacerlos todos se nota. */
  private updateMirror(): void {
    const next = this.field.value.split('\n');
    const prev = this.paragraphs;
    let start = 0;
    while (start < prev.length && start < next.length && prev[start] === next[start]) start++;
    let end = 0;
    const max = Math.min(prev.length, next.length) - start;
    while (end < max && prev[prev.length - 1 - end] === next[next.length - 1 - end]) end++;

    const nodes = this.mirror.childNodes;
    for (let i = prev.length - end - 1; i >= start; i--) nodes[i]!.remove();
    const fresh = document.createDocumentFragment();
    for (const text of next.slice(start, next.length - end)) {
      const p = document.createElement('div');
      p.append(text);
      fresh.append(p);
    }
    this.mirror.insertBefore(fresh, nodes[start] ?? null);
    this.paragraphs = next;
    this.field.style.height = `${this.mirror.offsetHeight}px`;
  }

  /** x en la ventana (centro de la siguiente letra); y dentro del papel (inicio de la línea). */
  private caretPoint(offset: number): Point {
    let index = 0;
    while (index < this.paragraphs.length - 1 && offset > this.paragraphs[index]!.length) {
      offset -= this.paragraphs[index]!.length + 1;
      index++;
    }
    const p = this.mirror.childNodes[index] as HTMLElement;
    const origin = this.mirror.getBoundingClientRect();
    const box = p.getBoundingClientRect();
    const node = p.firstChild;
    const length = this.paragraphs[index]!.length;
    const lineHeight = parseFloat(getComputedStyle(this.mirror).lineHeight);
    const half = parseFloat(getComputedStyle(this.mirror).fontSize) * 0.3;

    let x = box.left;
    let middle = box.top + lineHeight / 2;
    if (node && length > 0) {
      const range = document.createRange();
      const rect = (from: number, to: number) => {
        range.setStart(node, from);
        range.setEnd(node, to);
        const rects = range.getClientRects();
        return rects[rects.length - 1] ?? range.getBoundingClientRect();
      };
      const before = offset > 0 ? rect(offset - 1, offset) : null;
      const after = offset < length ? rect(offset, offset + 1) : null;
      // Al principio de una línea partida, el cursor se ve abajo y no al final de la anterior.
      const use = after && (!before || after.top > before.top + 1) ? after : before;
      if (use) {
        x = use === after ? use.left : use.right;
        middle = use.top + use.height / 2;
      }
    }
    const row = Math.max(0, Math.round((middle - box.top - lineHeight / 2) / lineHeight));
    return {
      x: Math.min(x, origin.right) + half,
      y: box.top - origin.top + row * lineHeight,
    };
  }
}
