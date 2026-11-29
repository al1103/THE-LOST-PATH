import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

describe('Uncle Bay isolated product boundary — not gameplay acceptance', () => {
  it('loads the MA GIẤU entry while preserving the original HTML scaffold', () => {
    const html = readFileSync('index.html', 'utf8');
    const moduleScripts = [...html.matchAll(/<script\b[^>]*>/gi)]
      .map(match => match[0]).filter(tag => /type\s*=\s*["']module["']/i.test(tag));
    const entries = moduleScripts.map(tag => tag.match(/src\s*=\s*["']([^"']+)/i)?.[1]?.replace(/^\.?\//, ''));
    expect(entries, 'The approved MA GIẤU entry must be live').toContain('src/ma-giau-lac/main.ts');
    expect(entries).not.toContain('src/uncle-bay/main.ts');
    expect(html).toMatch(/<html\b[^>]*lang\s*=\s*["']vi["']/i);
    expect(html).toContain('<main id="app"');

    const original = readFileSync('docs/reviews/ma-giau-lac/index.before-ma-giau-cutover.html');
    const originalHash = createHash('sha256').update(original).digest('hex').toUpperCase();
    expect(originalHash).toBe('37B98BE4335940CFF37F973C62B2214D433616E2D134DAC2AD6EC2148FD94FE6');
    expect(original.toString('utf8')).toContain('/src/uncle-bay/main.ts');
  });

  it('uses the authorized new app identity and output without replacing the old installer', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(pkg.version).toBe('0.3.0');
    expect(pkg.build.appId).toBe('vn.chubay.twelvenights');
    expect(pkg.build.directories.output.replaceAll('\\', '/')).toBe('release/uncle-bay/0.3.0');
  });

  it('keeps the compiler and test runners scoped to the new product', () => {
    const compiler = JSON.parse(readFileSync('tsconfig.uncle-bay.json', 'utf8'));
    expect(compiler.include).toContain('src/uncle-bay/**/*.ts');
    expect(compiler.include).not.toContain('src');
    expect(compiler.include).not.toContain('tests');
    const unit = readFileSync('vitest.uncle-bay.config.ts', 'utf8');
    const browser = readFileSync('playwright.uncle-bay.config.ts', 'utf8');
    expect(unit).toContain('tests/uncle-bay-*.test.ts');
    expect(browser).toContain('tests/e2e/uncle-bay');
    expect(browser).toContain("channel: 'chrome'");
  });
});
