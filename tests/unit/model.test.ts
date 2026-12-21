import { describe, expect, it } from 'vitest';
import { withBackup } from '../../src/agent/model.js';

const fake = (id: string, answer: () => unknown) => {
  const m = { specificationVersion: 'v4', provider: 'test', modelId: id, supportedUrls: {}, calls: 0, doGenerate: async () => { throw new Error('unused'); }, doStream: async () => { m.calls++; const r = answer(); if (r instanceof Error) throw r; return r; } };
  return m;
};
const failing = (statusCode: number) => () => Object.assign(new Error('no'), { statusCode });
const ok = () => ({ stream: null });
const ask = (m: unknown) => (m as { doStream(p: unknown): Promise<unknown> }).doStream({ prompt: [] });

describe('backup model', () => {
  it.each([429, 503])('takes over on %s, rests the primary, then goes back to it', async (code) => {
    let t = 0;
    const a = fake('a', failing(code)); const b = fake('b', ok);
    const m = withBackup(a as never, b as never, () => t);
    await ask(m); await ask(m);
    expect([a.calls, b.calls]).toEqual([1, 2]);
    t = 21_000; await ask(m);
    expect([a.calls, b.calls]).toEqual([2, 3]);
  });
  it('does not hide real errors, and is unused while the primary works', async () => {
    const b = fake('b', ok);
    await expect(ask(withBackup(fake('a', failing(400)) as never, b as never))).rejects.toThrow('no');
    await ask(withBackup(fake('a', ok) as never, b as never));
    expect(b.calls).toBe(0);
  });
});
