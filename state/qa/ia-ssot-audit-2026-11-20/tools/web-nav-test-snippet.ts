
// 2026-11-20 (decision menu-names-live-in-page-sources): why-jvto and policy menus read their
// page names from ekosistem too. Five files typed their own arrays, and the arrays disagreed.
test("why-jvto and policy menus type no page names", () => {
  const reader = read("src/lib/ecosystemContent/familyNav.ts");
  assert.match(reader, /navLabel/, "the family reader must read navLabel from the page source");
  assert.match(read("src/app/(website)/layout.tsx"), /getWhyJvtoNav/);
  assert.match(read("src/app/(website)/layout.tsx"), /getPolicyNav/);
  const menus = [
    "src/app/(website)/why-jvto/sidebarMenu.ts",
    "src/app/(website)/why-jvto/sidebar.tsx",
    "src/app/(website)/why-jvto/SidebarDesktop.tsx",
    "src/app/(website)/why-jvto/our-team/[slug]/page.tsx",
    "src/app/(website)/policy/sidebar.tsx",
    "src/app/(website)/policy/PolicyEcosystemPage.tsx",
    "src/components/why-jvto/WhyShell.tsx",
  ];
  for (const file of menus) {
    const typed = read(file).match(/href:\s*["']\/(?:why-jvto|policy)[^"']*["'],\s*label:\s*["']/g) ?? [];
    assert.equal(typed.length, 0, `${file} types ${typed.length} menu name(s); they come from navLabel`);
  }
});
