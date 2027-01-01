import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const publicDir = resolve(process.cwd(), 'public');
const plainDir = resolve(publicDir, 'plain');

describe('plain picnic page', () => {
  it('points its basket picture at a file that exists', () => {
    const html = readFileSync(resolve(plainDir, 'index.html'), 'utf8');
    const match = html.match(/<img\b[^>]*\bsrc="([^"]+)"/);
    expect(match).not.toBeNull();

    const src = match![1];
    const picturePath = src.startsWith('/')
      ? resolve(publicDir, `.${src}`)
      : resolve(plainDir, src);

    expect(existsSync(picturePath)).toBe(true);
  });

  it('cycles back to the first item after the last one', () => {
    const html = readFileSync(resolve(plainDir, 'index.html'), 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(script).not.toBeNull();

    const parsed = new DOMParser().parseFromString(html, 'text/html');
    document.body.innerHTML = parsed.body.innerHTML;
    window.eval(script![1]);

    const item = document.getElementById('item');
    const next = document.getElementById('next') as HTMLButtonElement;
    expect(item).not.toBeNull();

    next.onclick!(new PointerEvent('click'));
    expect(item!.textContent).toBe('Bread');
    next.onclick!(new PointerEvent('click'));
    expect(item!.textContent).toBe('Cheese');
    next.onclick!(new PointerEvent('click'));
    expect(item!.textContent).toBe('Blanket');

    document.body.innerHTML = '';
  });
});
