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
