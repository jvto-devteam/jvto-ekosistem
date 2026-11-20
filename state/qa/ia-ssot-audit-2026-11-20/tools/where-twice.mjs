// Shows the HTML context of each occurrence of a phrase on a live page (tag, classes of the 3 nearest ancestors).
const [, , route, ...phraseParts] = process.argv; const phrase = phraseParts.join(' ');
const html = await (await fetch('https://javavolcano-touroperator.com' + route, { headers: { 'user-agent': 'site-check/1.0' } })).text();
const body = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');
let i = -1, n = 0;
while ((i = body.indexOf(phrase, i + 1)) !== -1) {
  n++;
  const before = body.slice(Math.max(0, i - 2500), i);
  const opens = [...before.matchAll(/<([a-z0-9]+)\b([^>]*)>/gi)].slice(-4).map(m => m[1] + (m[2].match(/class="([^"]*)"/) ? '.' + m[2].match(/class="([^"]*)"/)[1].split(/\s+/).slice(0, 6).join('.') : '') + (/(aria-hidden|hidden)/.test(m[2]) ? ' [HIDDEN-ATTR]' : ''));
  const sect = [...before.matchAll(/<(section|div)\b[^>]*(?:id|data-section|aria-label(?:ledby)?)="([^"]+)"/gi)].slice(-1).map(m => m[2])[0];
  console.log(`#${n} @${i} section=${sect || '-'}\n   ${opens.join('\n   ')}`);
}
console.log(route, JSON.stringify(phrase), 'occurrences', n);
