import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { templatePath, templateText } from './generate-widget-template.mjs';

describe('the Windows widget template', () => {
  it('is the one the script writes', () => {
    assert.equal(readFileSync(templatePath, 'utf8'), templateText(), 'Run npm run widget-template');
  });
});
