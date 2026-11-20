// Checks rendered menus and the /why-jvto double paragraph on a given origin. Read-only.
const origin = process.argv[2];
const get = async r => (await fetch(origin + r, { headers: { 'user-agent': 'site-check/1.0' } })).text();
const vis = h => h.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ');
const linkLabels = (html, prefix) => { const out = []; const re = new RegExp(`<a\\b[^>]*href="(${prefix}[^"#?]*)"[^>]*>([\\s\\S]*?)<\\/a>`, 'gi'); let m; while ((m = re.exec(html))) { const t = m[2].replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); if (t) out.push(m[1] + ' = ' + t); } return [...new Set(out)]; };
const count = (h, s) => h.split(s).length - 1;
const pol = vis(await get('/policy/privacy'));
console.log('POLICY in-page nav labels:'); for (const l of linkLabels(pol.replace(/<footer\b[\s\S]*?<\/footer>/gi, ''), '/policy').filter(x => !/Read policy|Read the/i.test(x))) console.log('   ' + l);
const story = vis(await get('/why-jvto/our-story'));
console.log('WHY in-page nav labels:'); for (const l of linkLabels(story.replace(/<footer\b[\s\S]*?<\/footer>/gi, '').replace(/<header\b[\s\S]*?<\/header>/gi, ''), '/why-jvto').slice(0, 12)) console.log('   ' + l);
const foot = (story.match(/<footer\b[\s\S]*?<\/footer>/i) || [''])[0];
console.log('FOOTER why-jvto labels:'); for (const l of linkLabels(foot, '/why-jvto')) console.log('   ' + l);
console.log('FOOTER travel-guide labels:', linkLabels(foot, '/travel-guide').length);
const crew = vis(await get('/why-jvto/our-team/anjas'));
console.log('CREW page nav has "Why JVTO overview":', count(crew, 'Why JVTO overview'), '| "Community Standards":', count(crew, 'Community Standards') > 0);
const why = vis(await get('/why-jvto')).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
console.log('WHY hub: "Why travelers choose JVTO: police-led safety" x', count(why, 'Why travelers choose JVTO: police-led safety'));
console.log('WHY hub: difference lede x', count(why, 'Each one names what JVTO does and links the document that shows it.'), '| reviews lede x', count(why, 'Feedback grouped by what it proves, across three independent platforms'));
console.log('old labels anywhere on policy page: "Privacy Policy" x', count(pol.replace(/<[^>]+>/g, ' '), 'Privacy Policy'), '| "Booking & Cancellation" x', count(pol.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&'), 'Booking & Cancellation'));
