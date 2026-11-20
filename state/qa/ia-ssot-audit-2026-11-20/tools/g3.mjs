// G3: Archify dataflow IR. Facts -> SSOT render -> outputs -> API -> UI and JSON-LD.
import fs from 'fs';
const [, , outJson, outHtml, quality] = process.argv;
const spec = {
  schema_version: 1, diagram_type: 'dataflow',
  meta: { title: 'How a fact reaches the page and its JSON-LD', output: outHtml, quality_profile: quality, locale: 'en' },
  stages: [{ label: 'Facts (domain 1)' }, { label: 'Render scripts' }, { label: 'Outputs (domain 5)' }, { label: 'server.mjs API' }, { label: 'jvto-web' }],
  nodes: [
    { id: 'src', type: 'database', label: '*.source.json', sublabel: '52 page sources', stage: 0, row: 0 },
    { id: 'org', type: 'database', label: 'org + credentials', sublabel: 'organization.json etc.', stage: 0, row: 1 },
    { id: 'ppl', type: 'database', label: 'people + reviews', sublabel: 'people.json, reviews.json', stage: 0, row: 2 },
    { id: 'render', type: 'backend', label: 'render:web-content', sublabel: 'render-web-content-sources', stage: 1, row: 0 },
    { id: 'evgen', type: 'backend', label: 'evidence generator', sublabel: 'generate-evidence-amp...', stage: 1, row: 2 },
    { id: 'webout', type: 'cloud', label: 'website-output', sublabel: 'public-website/pages', stage: 2, row: 0 },
    { id: 'ldout', type: 'cloud', label: 'schema-output', sublabel: 'json-ld/pages', stage: 2, row: 1 },
    { id: 'index', type: 'cloud', label: 'route-output-index', sublabel: 'manifests, 339 routes', stage: 2, row: 2 },
    { id: 'claims', type: 'cloud', label: 'claim-registry', sublabel: 'public.output.json', stage: 2, row: 3 },
    { id: 'apipage', type: 'messagebus', label: '/api/website/page', sublabel: '?route=', stage: 3, row: 0 },
    { id: 'apild', type: 'messagebus', label: '/api/schema/page', sublabel: '?route=', stage: 3, row: 1 },
    { id: 'apiroutes', type: 'messagebus', label: '/api/website/routes', sublabel: 'route registry', stage: 3, row: 2 },
    { id: 'apifile', type: 'messagebus', label: '/api/file', sublabel: '?path=', stage: 3, row: 3 },
    { id: 'ui', type: 'frontend', label: 'page.tsx UI', sublabel: 'website.ts reader', stage: 4, row: 0 },
    { id: 'ld', type: 'frontend', label: 'JSON-LD script', sublabel: 'PageJsonLdCombined', stage: 4, row: 1 },
    { id: 'slugs', type: 'frontend', label: 'slug list', sublabel: 'guideRoutes, sitemap', stage: 4, row: 2 },
    { id: 'readers', type: 'frontend', label: 'data readers', sublabel: 'claims, people, reviews', stage: 4, row: 3 }
  ],
  flows: [
    { id: 'f-src', from: 'src', to: 'render', label: 'page facts', variant: 'emphasis' },
    { id: 'f-org', from: 'org', to: 'render', label: 'org, credentials' },
    { id: 'f-ppl', from: 'ppl', to: 'evgen', label: 'crew records' },
    { id: 'f-org-ev', from: 'org', to: 'evgen', label: 'claims, evidence' },
    { id: 'f-web', from: 'render', to: 'webout', label: 'page payload', variant: 'emphasis' },
    { id: 'f-ld', from: 'render', to: 'ldout', label: 'JSON-LD graph' },
    { id: 'f-idx', from: 'render', to: 'index', label: 'route registry' },
    { id: 'f-claims', from: 'evgen', to: 'claims', label: 'claim registry' },
    { id: 'f-apipage', from: 'webout', to: 'apipage', label: 'by route', variant: 'emphasis' },
    { id: 'f-apild', from: 'ldout', to: 'apild', label: 'by route' },
    { id: 'f-apiroutes', from: 'index', to: 'apiroutes', label: 'route list' },
    { id: 'f-apifile', from: 'claims', to: 'apifile', label: 'by path' },
    { id: 'f-ui', from: 'apipage', to: 'ui', label: 'page content', variant: 'emphasis' },
    { id: 'f-ldui', from: 'apild', to: 'ld', label: 'graph' },
    { id: 'f-slugs', from: 'apiroutes', to: 'slugs', label: 'slug list' },
    { id: 'f-readers', from: 'apifile', to: 'readers', label: 'raw JSON' }
  ],
  cards: [
    { dot: 'emerald', title: 'Main path', items: ['A page fact is typed once in a *.source.json', 'render:web-content writes one website-output and one schema-output per route', 'jvto-web asks for both by route and prints them'] },
    { dot: 'amber', title: 'Paths not drawn', items: ['people.json, reviews.json, credentials.json are also served raw through /api/file, with no render step', 'Each web reader tries the local sibling checkout first, then HTTP', 'PageJsonLdCombined builds a fallback graph in jvto-web when no schema-output arrives'] },
    { dot: 'cyan', title: 'Navigation', items: ['travel-guide nav labels come from ekosistem (navLabel, navOrder)', 'why-jvto and policy nav lists are typed in jvto-web files'] }
  ]
};
fs.writeFileSync(outJson, JSON.stringify(spec, null, 1)); console.log(spec.nodes.length, 'nodes', spec.flows.length, 'flows');
