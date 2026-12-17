// Preview only: draws the platform shell's markup for the docs page and the
// two-page demo, so both show exactly the same thing. A real platform writes
// this markup into each page (see "Use it" on previews/platform-shell.html).
(() => {
  const svg = (d) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    work: '<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><rect x="3" y="4" width="6" height="6" rx="1"/>',
    ideas: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    architecture: '<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>',
    status: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  };
  const PAGES = [
    ['home', 'Home', 'How the box is doing', 'index.html'],
    ['work', 'Work', 'Issues and PRs across repos', 'work.html'],
    ['ideas', 'Ideas', 'The ideas ledger, scored', '#'],
    ['architecture', 'Architecture', 'Live system design of every repo', '#'],
    ['status', 'Status', 'Every service, up or down', '#'],
  ];
  const APPS = [['HA', 'Home Assistant'], ['JF', 'Jellyfin'], ['GR', 'Grafana'], ['PO', 'Portainer'], ['SO', 'Sonarr'], ['RA', 'Radarr']];

  // id: unique per shell on the page. base: where the demo pages live.
  window.platformShell = ({ id, page, collapsed = false, base = '', actions = '', main = '' }) => {
    const current = PAGES.find((p) => p[0] === page);
    const links = PAGES.map(([key, name, hint, href]) => `
          <li><a href="${href === '#' ? '#' : base + href}"${key === page ? ' aria-current="page"' : ''}>${svg(I[key])}<span class="app-sidebar-label">${name}</span><span class="platform-hint">${hint}</span></a></li>`).join('');
    const apps = APPS.map(([mono, name]) => `
          <li><a class="platform-app" href="https://example.com/" target="_blank" rel="noopener"><span class="platform-app-icon" aria-hidden="true">${mono}</span><span class="platform-app-name link-external">${name}</span><span class="visually-hidden"> (opens in a new tab)</span></a></li>`).join('');
    const expanded = !collapsed;
    return `
<div class="app-shell platform-shell" data-sidebar="${collapsed ? 'collapsed' : 'expanded'}">
  <div class="app-shell-grid">
    <header class="site-header">
      <div class="site-header-inner">
        <a class="site-brand" href="${base}index.html">${svg(I.home)}<span class="platform-name">Homelab</span></a>
        <span class="platform-crumb">${current[1]}</span>
        <button type="button" class="platform-page-button" popovertarget="${id}-nav">${current[1]}<span class="visually-hidden">, switch page</span>${svg(I.down)}</button>
        <div class="site-actions">
          ${actions}
          <button type="button" class="btn btn-ghost btn-icon" popovertarget="${id}-apps" aria-label="Apps">${svg(I.grid)}</button>
        </div>
      </div>
    </header>
    <div class="popover platform-apps" id="${id}-apps" popover>
      <p class="platform-apps-title" id="${id}-apps-title">Apps</p>
      <ul aria-labelledby="${id}-apps-title">${apps}
      </ul>
    </div>
    <nav class="app-sidebar" id="${id}-nav" popover aria-label="Pages">
      <div class="app-sidebar-section">
        <ul>${links}
        </ul>
      </div>
      <button type="button" class="btn btn-ghost btn-icon app-sidebar-toggle" aria-controls="${id}-nav" aria-expanded="${expanded}" aria-label="${expanded ? 'Collapse sidebar' : 'Expand sidebar'}">${svg(I.left)}<span class="platform-toggle-label" aria-hidden="true">Collapse</span></button>
    </nav>
    <main class="app-main" id="${id}-main">${main}</main>
  </div>
</div>`;
  };
  window.platformIcons = { refresh: svg(I.refresh) };

  // The app shell's collapse toggle, as a consumer would write it.
  window.platformWire = (root) => {
    root.querySelectorAll('.platform-shell').forEach((shell) => {
      const toggle = shell.querySelector('.app-sidebar-toggle');
      toggle.addEventListener('click', () => {
        const next = shell.dataset.sidebar === 'collapsed' ? 'expanded' : 'collapsed';
        shell.dataset.sidebar = next;
        toggle.setAttribute('aria-expanded', String(next === 'expanded'));
        toggle.setAttribute('aria-label', next === 'expanded' ? 'Collapse sidebar' : 'Expand sidebar');
      });
      shell.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
    });
  };
})();
