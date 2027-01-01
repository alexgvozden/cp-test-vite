import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const publicDir = resolve(process.cwd(), 'public');
const placesDir = resolve(publicDir, 'places');

describe('picnic places page', () => {
  it('points its lake picture at a file that exists', () => {
    const html = readFileSync(resolve(placesDir, 'index.html'), 'utf8');
    const match = html.match(/<img\b[^>]*\bsrc="([^"]+)"/);
    expect(match).not.toBeNull();

    const src = match![1];
    const picturePath = src.startsWith('/')
      ? resolve(publicDir, `.${src}`)
      : resolve(placesDir, src);

    expect(existsSync(picturePath)).toBe(true);
  });
});
