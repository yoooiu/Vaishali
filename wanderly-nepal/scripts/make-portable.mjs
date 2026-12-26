/**
 * Builds a double-clickable copy of the site in ./open-me.
 * CSS and JS are inlined, and all asset URLs are made relative so the
 * pages work from a local folder (file://) without a web server.
 * It covers the public site (index.html) and the admin panel (admin.html).
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const out = path.join(root, 'open-me');

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  throw new Error('dist/index.html was not found. Run "npm run build" first.');
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

function buildPage(file) {
  let html = fs.readFileSync(path.join(dist, file), 'utf8');

  /* Inline the stylesheet */
  const cssTag = html.match(/<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/i);
  if (!cssTag) throw new Error(`Could not find the stylesheet tag in dist/${file}.`);

  const cssFile = path.join(dist, cssTag[1].replace(/^\//, ''));
  let css = fs.readFileSync(cssFile, 'utf8');
  css = css
    .replaceAll('url(/fonts/', 'url(./fonts/')
    .replaceAll('url("/fonts/', 'url("./fonts/')
    .replaceAll("url('/fonts/", "url('./fonts/")
    .replaceAll('url(/images/', 'url(./images/')
    .replaceAll('url("/images/', 'url("./images/')
    .replaceAll("url('/images/", "url('./images/");
  html = html.replace(cssTag[0], () => `<style>\n${css}\n</style>`);

  /* Inline the script as a classic script so file:// does not block it */
  const jsTag = html.match(/<script\s+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/i);
  if (!jsTag) throw new Error(`Could not find the module script tag in dist/${file}.`);

  const jsFile = path.join(dist, jsTag[1].replace(/^\//, ''));
  let js = fs.readFileSync(jsFile, 'utf8');
  js = js
    .replaceAll('/images/', './images/')
    .replaceAll('/fonts/', './fonts/')
    .replace(/<\/script/gi, '<\\/script');
  /* Make static markup URLs relative and move the script to the end of <body> */
  html = html
    .replace(jsTag[0], '')
    .replaceAll('src="/images/', 'src="./images/')
    .replaceAll('srcset="/images/', 'srcset="./images/')
    .replaceAll(', /images/', ', ./images/')
    .replaceAll('content="/images/', 'content="./images/')
    .replaceAll('"/images/', '"./images/')
    .replaceAll('href="/favicon', 'href="./favicon')
    .replaceAll('href="/apple-touch-icon', 'href="./apple-touch-icon');

  if (!html.includes('</body>')) throw new Error(`Could not find </body> in dist/${file}.`);
  html = html.replace('</body>', () => `  <script>\n${js}\n</script>\n</body>`);

  /* Fail loudly if an absolute asset URL is still left behind */
  const leftovers = [];
  for (const m of html.matchAll(/(?:src|srcset|href|content)="([^"]*)"/g)) {
    const value = m[1];
    const urls = m[0].startsWith('srcset=')
      ? value.split(',').map((s) => s.trim().split(/\s+/)[0])
      : [value.trim()];
    for (const u of urls) {
      if (u.startsWith('/') && !u.startsWith('//')) leftovers.push(u);
    }
  }
  leftovers.push(...[...html.matchAll(/"\/images\/[^"]+"/g)].map((m) => m[0]));
  if (leftovers.length) {
    throw new Error(`Absolute URLs remain in the portable ${file}: ` + leftovers.join(', '));
  }

  fs.writeFileSync(path.join(out, file), html);
  return (fs.statSync(path.join(out, file)).size / 1024).toFixed(0);
}

/* Copy images, fonts, icons and robots.txt next to the HTML files */
fs.cpSync(path.join(dist, 'images'), path.join(out, 'images'), { recursive: true });
fs.cpSync(path.join(dist, 'fonts'), path.join(out, 'fonts'), { recursive: true });
for (const file of ['favicon.ico', 'favicon-32.png', 'apple-touch-icon.png', 'robots.txt']) {
  const src = path.join(dist, file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(out, file));
}

const indexSize = buildPage('index.html');
console.log(`Portable site written to open-me/index.html (${indexSize} KB, CSS + JS inlined).`);

if (fs.existsSync(path.join(dist, 'admin.html'))) {
  const adminSize = buildPage('admin.html');
  console.log(`Portable admin written to open-me/admin.html (${adminSize} KB, CSS + JS inlined).`);
} else {
  console.log('dist/admin.html was not found, so open-me/admin.html was skipped.');
}
