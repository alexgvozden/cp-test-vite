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
});

describe('plain picnic checklist', () => {
  it('stays on the last item when next is pressed again without an error', () => {
    const html = readFileSync(resolve(plainDir, 'index.html'), 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/)![1];
    document.body.innerHTML = '<p id="item">Blanket</p><button id="next">Next item</button><button id="weather">Check the weather</button><p id="sky"></p>';
    new Function(script)();

    const next = document.getElementById('next') as HTMLButtonElement;
    const item = document.getElementById('item')!;
    next.click();
    next.click();
    next.click();
    next.click();

    expect(item.textContent).toBe('Cheese');
  });
});
