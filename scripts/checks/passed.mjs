/** The checks that passed on this machine, each by the value of all it depends on (`inputs.mjs`), for every worktree. */
import { appendFileSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const MOST = 200_000;

export class Passed {
  #file; #values;

  constructor(cache, name) {
    this.#file = cache && path.join(cache, `${name}.txt`);
    let text = '';
    try { text = readFileSync(this.#file, 'utf8'); } catch { /* none yet */ }
    const lines = text.split('\n').filter((line) => line.length === 32);
    this.#values = new Set(lines);
    if (lines.length > MOST) {
      // The newest stand last. What another command adds in this moment is lost: its files are checked once more.
      writeFileSync(`${this.#file}.${process.pid}`, `${lines.slice(-MOST / 2).join('\n')}\n`);
      renameSync(`${this.#file}.${process.pid}`, this.#file);
    }
  }

  has(value) { return this.#values.has(value); }

  add(values) {
    const added = values.filter((value) => !this.#values.has(value));
    for (const value of added) this.#values.add(value);
    if (!this.#file || !added.length) return;
    mkdirSync(path.dirname(this.#file), { recursive: true });
    appendFileSync(this.#file, `\n${added.join('\n')}\n`);
  }
}
