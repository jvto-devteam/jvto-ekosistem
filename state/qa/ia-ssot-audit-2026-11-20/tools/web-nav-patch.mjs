// One-shot patch for jvto-web: menus of why-jvto and policy read names from ekosistem. Fails loudly if any anchor is missing.
import fs from 'fs'; import path from 'path';
const root = process.argv[2];
const A = 'src/app/(website)';
function patch(rel, pairs) {
  const f = path.join(root, rel); let s = fs.readFileSync(f, 'utf8'); const nl = s.includes('\r\n') ? '\r\n' : '\n';
  for (const [a0, b0, all] of pairs) {
    const a = a0.replace(/\n/g, nl), b = b0.replace(/\n/g, nl);
    if (!s.includes(a)) throw new Error(`${rel}: anchor not found:\n${a0.slice(0, 120)}`);
    s = all ? s.split(a).join(b) : s.replace(a, () => b);
  }
  fs.writeFileSync(f, s); console.log('patched', rel);
}

// --- policy sidebar (client): items come from the Navbar
patch(`${A}/policy/sidebar.tsx`, [
  [`  ArrowLeft,\n} from "lucide-react";`, `  ArrowLeft,\n  type LucideIcon,\n} from "lucide-react";`],
  [`  onBack?: () => void;\n}`, `  onBack?: () => void;\n  items?: { href: string; label: string }[];\n}`],
  [`const POLICY_MENU = [
  { href: "/policy", label: "Policy Hub", icon: ShieldCheck },
  {
    href: "/policy/booking-payment-cancellation",
    label: "Booking & Cancellation",
    icon: ReceiptText,
  },
  {
    href: "/policy/inclusions-exclusions",
    label: "Inclusions & Exclusions",
    icon: FileCheck,
  },
  { href: "/policy/privacy", label: "Privacy Policy", icon: Lock },
];`, `// Icons only. Page names and order come from jvto-ekosistem (getPolicyNav), passed in as items.
const ICONS: Record<string, LucideIcon> = {
  "/policy": ShieldCheck,
  "/policy/booking-payment-cancellation": ReceiptText,
  "/policy/inclusions-exclusions": FileCheck,
  "/policy/privacy": Lock,
};`],
  [`export default function SidebarPolicy({ isMobile, onBack }: SidebarProps) {`, `export default function SidebarPolicy({ isMobile, onBack, items }: SidebarProps) {`],
  [`        {POLICY_MENU.map((item) => {\n          const isActive = pathname === item.href;`, `        {(items ?? []).map((item) => {\n          const Icon = ICONS[item.href] ?? ShieldCheck;\n          const isActive = pathname === item.href;`],
]);

// --- why-jvto sidebar (client)
patch(`${A}/why-jvto/sidebar.tsx`, [
  [`import { WHY_MENU } from "./sidebarMenu";`, `import { WHY_DEFAULT_ICON, WHY_ICONS, type WhyNavItem } from "./sidebarMenu";`],
  [`  onBack?: () => void;\n}`, `  onBack?: () => void;\n  items?: WhyNavItem[];\n}`],
  [`export default function SidebarWhy({ isMobile, onBack }: SidebarProps) {`, `export default function SidebarWhy({ isMobile, onBack, items }: SidebarProps) {`],
  [`          {WHY_MENU.map((item) => {\n            const isActive = pathname === item.href;`, `          {(items ?? []).map((item) => {\n            const Icon = WHY_ICONS[item.href] ?? WHY_DEFAULT_ICON;\n            const isActive = pathname === item.href;`],
  [`                  <item.icon size={14} />`, `                  <Icon size={14} />`],
]);

// --- why-jvto desktop rail (server)
patch(`${A}/why-jvto/SidebarDesktop.tsx`, [
  [`import { WHY_MENU } from "./sidebarMenu";`, `import { WHY_DEFAULT_ICON, WHY_ICONS, type WhyNavItem } from "./sidebarMenu";`],
  [`export default function SidebarDesktop({\n  currentPath,\n}: {\n  currentPath: string;\n}) {`, `export default function SidebarDesktop({\n  currentPath,\n  items,\n}: {\n  currentPath: string;\n  items: WhyNavItem[];\n}) {`],
  [`          {WHY_MENU.map((item) => {\n            const isActive = currentPath === item.href;\n            const Icon = item.icon;`, `          {items.map((item) => {\n            const isActive = currentPath === item.href;\n            const Icon = WHY_ICONS[item.href] ?? WHY_DEFAULT_ICON;`],
]);

// --- why-jvto/[slug] page
patch(`${A}/why-jvto/[slug]/page.tsx`, [
  [`import { WHY_MENU } from "../sidebarMenu";`, `import { getWhyJvtoNav } from "@/lib/ecosystemContent/familyNav";`],
  [`  const h1 = page.meta.title;`, `  const whyNav = await getWhyJvtoNav();\n  const h1 = page.meta.title;`],
  [`<SidebarDesktop currentPath={\`/why-jvto/\${slug}\`} />`, `<SidebarDesktop currentPath={\`/why-jvto/\${slug}\`} items={whyNav} />`],
  [`WHY_MENU.find((m) => m.href === route)?.label ?? h1`, `whyNav.find((m) => m.href === route)?.label ?? h1`],
  [`{WHY_MENU.map((item) => (`, `{whyNav.map((item) => (`, true],
]);

// --- WhyShell: WhyNav takes its items
patch(`src/components/why-jvto/WhyShell.tsx`, [
  [`export const WHY_JVTO_NAV = [
  { href: "/why-jvto", label: "Why JVTO overview" },
  { href: "/why-jvto/the-jvto-difference", label: "The JVTO Difference" },
  { href: "/why-jvto/reviews", label: "Reviews" },
  { href: "/why-jvto/our-story", label: "Our Story" },
  { href: "/why-jvto/our-team", label: "Our Team" },
  { href: "/why-jvto/community-standards", label: "Community Standards" },
] as const;

`, ``],
  [`export function WhyNav({ active, proofHref = "/verify-jvto", proofLabel = "Open proof library" }: { active: string; proofHref?: string; proofLabel?: string }) {`, `export function WhyNav({ active, items, proofHref = "/verify-jvto", proofLabel = "Open proof library" }: { active: string; items: { href: string; label: string }[]; proofHref?: string; proofLabel?: string }) {`],
  [`          {WHY_JVTO_NAV.map(({ href, label }) => {`, `          {items.map(({ href, label }) => {`],
]);

// --- pages that render WhyNav
for (const p of ['community-standards', 'our-story', 'reviews', 'the-jvto-difference']) {
  patch(`${A}/why-jvto/${p}/page.tsx`, [[`<WhyNav active={ROUTE} />`, `<WhyNav active={ROUTE} items={await getWhyJvtoNav()} />`]]);
  const f = path.join(root, `${A}/why-jvto/${p}/page.tsx`); let s = fs.readFileSync(f, 'utf8'); const nl = s.includes('\r\n') ? '\r\n' : '\n';
  const lines = s.split(nl); let last = -1; lines.forEach((l, i) => { if (/^import .* from ["'][^"']+["'];?$/.test(l) || /^\} from ["'][^"']+["'];?$/.test(l)) last = i; });
  lines.splice(last + 1, 0, `import { getWhyJvtoNav } from "@/lib/ecosystemContent/familyNav";`); fs.writeFileSync(f, lines.join(nl));
}

// --- crew profile page
patch(`${A}/why-jvto/our-team/[slug]/page.tsx`, [
  [`const WHY_JVTO_NAV = [
  { href: "/why-jvto", label: "Why JVTO overview" },
  { href: "/why-jvto/the-jvto-difference", label: "The JVTO Difference" },
  { href: "/why-jvto/reviews", label: "Reviews" },
  { href: "/why-jvto/our-story", label: "Our Story" },
  { href: "/why-jvto/our-team", label: "Our Team" },
  { href: "/why-jvto/community-standards", label: "Community Standards" },
];
`, ``],
  [`import { loadEcosystemPage, staticRouteCanonical } from "@/lib/ecosystemContent/staticPageAdapter";`, `import { loadEcosystemPage, staticRouteCanonical } from "@/lib/ecosystemContent/staticPageAdapter";\nimport { getWhyJvtoNav } from "@/lib/ecosystemContent/familyNav";`],
  [`  const bio = await getCrewBio(slug);`, `  const bio = await getCrewBio(slug);\n  const whyNav = await getWhyJvtoNav();`],
  [`{WHY_JVTO_NAV.map(({ href, label }) => {`, `{whyNav.map(({ href, label }) => {`],
]);

// --- policy pages
patch(`${A}/policy/PolicyEcosystemPage.tsx`, [
  [`const POLICY_NAV = [
  { href: "/policy", label: "Policy Hub" },
  {
    href: "/policy/booking-payment-cancellation",
    label: "Booking, Payment & Cancellation",
  },
  {
    href: "/policy/inclusions-exclusions",
    label: "Inclusions & Exclusions",
  },
  { href: "/policy/privacy", label: "Privacy & Data Protection" },
];
`, `import { getPolicyNav } from "@/lib/ecosystemContent/familyNav";
`],
  [`  const [page, evidence] = await Promise.all([loadEcosystemPage(route), loadClaimEvidence(route)]);`, `  const [page, evidence, policyNav] = await Promise.all([loadEcosystemPage(route), loadClaimEvidence(route), getPolicyNav()]);`],
  [`{POLICY_NAV.map(({ href, label }) => {`, `{policyNav.map(({ href, label }) => {`],
]);

// --- layout: fetch once, hand to Navbar and Footer
patch(`${A}/layout.tsx`, [
  [`import { getTravelGuideNav } from "@/lib/ecosystemContent/travelGuideNav";`, `import { getTravelGuideNav } from "@/lib/ecosystemContent/travelGuideNav";\nimport { getPolicyNav, getWhyJvtoNav } from "@/lib/ecosystemContent/familyNav";`],
  [`  const travelGuideNav = await getTravelGuideNav();`, `  const [travelGuideNav, whyJvtoNav, policyNav] = await Promise.all([getTravelGuideNav(), getWhyJvtoNav(), getPolicyNav()]);`],
  [`<Navbar packageCount={packages.length} travelGuideNav={travelGuideNav} />`, `<Navbar packageCount={packages.length} travelGuideNav={travelGuideNav} whyJvtoNav={whyJvtoNav} policyNav={policyNav} />`],
  [`<Footer travelGuideNav={travelGuideNav} trustTiles={trustTiles} />`, `<Footer travelGuideNav={travelGuideNav} whyJvtoNav={whyJvtoNav} trustTiles={trustTiles} />`],
]);

// --- Navbar
patch(`src/components/website/Navbar.tsx`, [
  [`  travelGuideNav?: { href: string; label: string }[];\n}\n\nconst NavbarInner: React.FC<NavbarInnerProps> = ({ packageCount, travelGuideNav }) => {`, `  travelGuideNav?: { href: string; label: string }[];\n  whyJvtoNav?: { href: string; label: string }[];\n  policyNav?: { href: string; label: string }[];\n}\n\nconst NavbarInner: React.FC<NavbarInnerProps> = ({ packageCount, travelGuideNav, whyJvtoNav, policyNav }) => {`],
  [`              <SidebarPolicy\n                isMobile\n                onBack`, `              <SidebarPolicy\n                isMobile\n                items={policyNav}\n                onBack`],
  [`<SidebarWhy isMobile onBack={() => setMobileMenuView("main")} />`, `<SidebarWhy isMobile items={whyJvtoNav} onBack={() => setMobileMenuView("main")} />`],
]);

// --- Footer: why-jvto names come from the same menu
patch(`src/components/website/Footer.tsx`, [
  [`      { href: "/why-jvto", label: "Why JVTO" },
      { href: "/why-jvto/our-story", label: "Our Story" },
      { href: "/why-jvto/our-team", label: "Our Team" },
      { href: "/why-jvto/reviews", label: "Reviews" },
      { href: "/why-jvto/the-jvto-difference", label: "The JVTO Difference" },
      { href: "/why-jvto/community-standards", label: "Community & Guides" },`, `      { href: "/why-jvto" },
      { href: "/why-jvto/our-story" },
      { href: "/why-jvto/our-team" },
      { href: "/why-jvto/reviews" },
      { href: "/why-jvto/the-jvto-difference" },
      { href: "/why-jvto/community-standards" },`],
  [`  travelGuideNav?: { href: string; label: string }[];`, `  travelGuideNav?: { href: string; label: string }[];\n  whyJvtoNav?: { href: string; label: string }[];`],
  [`}> = ({ travelGuideNav, trustTiles = [] }) => {`, `}> = ({ travelGuideNav, whyJvtoNav, trustTiles = [] }) => {`],
  [`const label = link.label ?? travelGuideNav?.find((item) => item.href === link.href)?.label;`, `const label = link.label ?? [...(travelGuideNav ?? []), ...(whyJvtoNav ?? [])].find((item) => item.href === link.href)?.label;`],
]);
console.log('done');
