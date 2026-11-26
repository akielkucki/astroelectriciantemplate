// Runs after `astro build`: checks every built page against the style guide, reports sizes
// against the budget, and prints the launch checklist. Errors fail the build.
import type { AstroIntegration } from 'astro';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import rawSite from '../../site.json';
import rawResources from '../../resources.json';
import { prepare, launchChecklist } from '../lib/prepare';

// Raw sizes. Tailwind trades a little HTML weight (utility classes) for a small, fixed CSS file;
// gzip sizes are printed next to these and are what visitors actually download.
const BUDGET = { html: 110 * 1024, css: 50 * 1024, js: 15 * 1024 };

// Copy rules carried over from the HVAC template's style guide.
const BANNED_PHRASES = [
  'trusted electrical experts', 'trusted hvac experts', 'top-rated', 'world-class', 'best in class', 'best-in-class',
  'peace of mind you deserve', 'your comfort is our priority', "we've got you covered",
  'one-stop shop', 'seamless', 'elevate', 'unlock', 'next-level', 'most popular',
  "it's not just", 'isn’t just', "isn't just",
];
const BANNED_FONTS = /^["']?(Inter|Geist|Space Grotesk|Roboto|Open Sans|Montserrat)\b/;

// The font a declaration actually asks for: the first family in each font-family or --font-* value.
// Fallbacks further down the list (Tailwind's preflight system stack names Roboto) are fine.
function chosenFonts(css: string): string[] {
  const out: string[] = [];
  for (const m of css.matchAll(/(?:font-family|--font-[\w-]+)\s*:\s*([^;}]+)/g)) {
    let value = m[1].trim();
    // var(--x, fallback): the variable is checked where it is defined, so look at the fallback (if any).
    while (value.startsWith('var(')) {
      const comma = value.indexOf(',');
      if (comma === -1) {
        value = '';
        break;
      }
      value = value.slice(comma + 1).trim();
    }
    if (value) out.push(value);
  }
  return out;
}
const EM_DASHES = [/—/g, /&mdash;/g, /&#8212;/g, /&#x2014;/gi];

const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
const lineAt = (text: string, index: number) => text.slice(0, index).split('\n').length;

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

function checkHtml(name: string, html: string, errors: string[], warnings: string[]) {
  const visible = html.replace(/<!--[\s\S]*?-->/g, '');
  for (const re of EM_DASHES) {
    for (const m of visible.matchAll(re)) {
      const snippet = visible.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ');
      errors.push(`${name}: em dash (line ${lineAt(visible, m.index)}): "...${snippet}..."`);
    }
  }
  const leftover = visible.indexOf('{{');
  if (leftover !== -1) errors.push(`${name}: unresolved "{{" token at line ${lineAt(visible, leftover)} (check site.json)`);

  const text = visible
    .replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .toLowerCase()
    .replace(/&#39;|&#x27;/g, "'");
  for (const phrase of BANNED_PHRASES) {
    if (text.includes(phrase)) warnings.push(`${name}: banned phrase "${phrase}"`);
  }
  if (/(^|\s)#1\b/.test(text)) warnings.push(`${name}: banned claim "#1"`);
}

export default function siteChecks(): AstroIntegration {
  return {
    name: 'site-checks',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const out = fileURLToPath(dir);
        const { site, missing } = prepare(rawSite, rawResources, new Date());
        const errors: string[] = [];
        const warnings = [...missing].map((m) => `missing value ${m}`);
        const files = (await walk(out)).map((f) => ({ full: f, rel: path.relative(out, f).split(path.sep).join('/') }));

        const pages: { rel: string; size: number; gz: number }[] = [];
        let css = 0;
        let cssGz = 0;
        let js = 0;
        let jsGz = 0;
        for (const f of files) {
          if (f.rel.endsWith('.html')) {
            const html = await readFile(f.full, 'utf8');
            checkHtml(f.rel, html, errors, warnings);
            pages.push({ rel: f.rel, size: Buffer.byteLength(html), gz: gzipSync(html).byteLength });
          } else if (f.rel.endsWith('.css')) {
            const text = await readFile(f.full, 'utf8');
            for (const value of chosenFonts(text)) {
              const font = value.match(BANNED_FONTS);
              if (font) errors.push(`${f.rel}: banned font family "${font[1]}"`);
            }
            css += Buffer.byteLength(text);
            cssGz += gzipSync(text).byteLength;
          } else if (f.rel.endsWith('.js')) {
            const buf = await readFile(f.full);
            js += buf.byteLength;
            jsGz += gzipSync(buf).byteLength;
          }
        }

        const biggest = [...pages].sort((a, b) => b.size - a.size)[0];
        if (biggest && biggest.size > BUDGET.html) warnings.push(`${biggest.rel} is ${kb(biggest.size)} (budget ${kb(BUDGET.html)})`);
        if (css > BUDGET.css) warnings.push(`CSS is ${kb(css)} (budget ${kb(BUDGET.css)})`);
        if (js > BUDGET.js) warnings.push(`JS is ${kb(js)} (budget ${kb(BUDGET.js)})`);

        // Detail pages in a folder, not counting the folder's own hub page (services/index.html).
        const count = (d: string) => pages.filter((p) => p.rel.startsWith(`${d}/`) && p.rel !== `${d}/index.html`).length;
        const checklist = launchChecklist(site);
        const lines = [
          '',
          `Built ${pages.length} pages for ${site.business.name} (${site.season} season)`,
          `  ${pages.length - count('services') - count('areas') - count('resources')} main pages, ${count('services')} services, ${count('areas')} towns, ${count('resources')} resources`,
          `  largest page ${biggest ? `${biggest.rel} ${kb(biggest.size)} (${kb(biggest.gz)} gzip)` : 'n/a'} · CSS ${kb(css)} (${kb(cssGz)} gzip) · JS ${kb(js)} (${kb(jsGz)} gzip)`,
        ];
        if (warnings.length) lines.push('', `Warnings (${warnings.length}):`, ...warnings.map((w) => `  ! ${w}`));
        if (errors.length) lines.push('', `Errors (${errors.length}):`, ...errors.map((e) => `  x ${e}`));
        if (checklist.length) lines.push('', `Launch checklist (${checklist.length} open):`, ...checklist.map((t) => `  [ ] ${t}`));
        console.log(`${lines.join('\n')}\n`);

        if (errors.length) throw new Error(`Site checks failed with ${errors.length} error(s). See the list above.`);
      },
    },
  };
}
