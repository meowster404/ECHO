import {
  IconArrowRight,
  IconCheck,
  IconDownload,
  IconFileArchive,
  IconFolderOpen,
  IconGlobe,
  IconLayers,
  IconLock,
  IconNetwork,
  IconRecord,
  IconReplay,
  IconTerminal,
  IconZap,
} from '@echo/ui';

const REPO_URL = 'https://github.com/meowster404/ECHO';
const RELEASES_URL = `${REPO_URL}/releases/latest`;
const CONTRIBUTING_URL = `${REPO_URL}/blob/main/CONTRIBUTING.md`;
const WEB_VIEWER_URL = 'https://meowster404.github.io/ECHO/viewer/';

const C = {
  bg: '#1E2025',
  surface: '#242830',
  deep: '#181B1F',
  border: 'rgba(255,255,255,0.07)',
  borderStrong: 'rgba(255,255,255,0.13)',
  brand: '#FF4500',
  brandLight: '#FF6B35',
  textPrimary: '#F0EBE3',
  textSecondary: '#9A9FA8',
  textMuted: '#5C6370',
  success: '#34D399',
  error: '#FF4D4D',
  info: '#60A5FA',
};

const CHANGELOG = [
  {
    version: 'v0.1.0',
    date: 'December 2026',
    tag: 'Latest',
    summary: 'Initial open-source release across Desktop, Chrome Extension, and Web Viewer.',
    items: [
      'ECHO Desktop (.exe / .msi) built with Tauri 2 + Rust and native .echo file association.',
      'Chrome Extension (MV3) capturing rrweb DOM mutations, console logs/errors, and fetch/XHR network requests.',
      'Zero-upload Web Viewer with full-width Overview, Console stack inspector, and Network trace.',
      'Always-on privacy redaction: masked inputs, stripped auth/cookie headers, and data-echo-private blocking.',
      'Portable .echo v1.0 ZIP archive with NDJSON event streams and SHA-256 integrity manifest.',
    ],
  },
  {
    version: 'v0.2.0',
    date: 'Upcoming',
    tag: 'In Progress',
    summary: 'Interactive DOM timeline playback and multi-OS desktop installers.',
    items: [
      'Synchronized rrweb DOM replay scrubber linked with console and network events.',
      'Screenshot attachment capture and inline timeline markers.',
      'macOS (.dmg) and Linux (.AppImage / .deb) release builds via GitHub Actions.',
    ],
  },
];

export function App() {
  return (
    <>
      <style>{globalStyles}</style>
      <div style={S.page}>
        <div style={S.ambientGlow} />

        {/* ── Top Navigation ─────────────────────────────────── */}
        <header style={S.header}>
          <div style={S.headerInner}>
            <a href="#top" style={S.brandLink}>
              <img
                src="/logo.png"
                width={28}
                height={28}
                alt="ECHO"
                style={{ borderRadius: 7, objectFit: 'cover' }}
              />
              <span style={S.brandName}>ECHO</span>
              <span style={S.versionPill}>v0.1.0</span>
            </a>

            <nav className="landing-nav" style={S.nav}>
              <a href="#downloads" className="nav-link" style={S.navLink}>Downloads</a>
              <a href="#updates" className="nav-link" style={S.navLink}>Updates</a>
              <a href="#architecture" className="nav-link" style={S.navLink}>Architecture</a>
              <a href="#opensource" className="nav-link" style={S.navLink}>Open Source</a>
            </nav>

            <div style={S.headerActions}>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={S.ghostBtn}>
                <IconLayers size={13} color={C.textSecondary} />
                <span>GitHub</span>
              </a>
              <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" className="btn-primary" style={S.primaryBtnSm}>
                <IconDownload size={13} color="#fff" />
                <span>Download .exe</span>
              </a>
            </div>
          </div>
        </header>

        {/* ── Hero ───────────────────────────────────────────── */}
        <section id="top" style={S.heroSection}>
          <div style={S.container}>
            <div style={S.heroBadgeRow}>
              <span style={S.releaseBadge}>
                <IconZap size={11} color={C.brandLight} />
                <span>v0.1.0 Open Source Release</span>
              </span>
              <span style={S.metaPill}>Apache-2.0 License</span>
              <span style={S.metaPill}>Local-First</span>
            </div>

            <h1 style={S.heroTitle}>
              The internet&apos;s replay button
              <br />
              <span style={S.heroAccent}>for developers.</span>
            </h1>

            <p style={S.heroLead}>
              Don&apos;t just report a bug — send the entire experience that caused it. Record DOM
              state, console errors, and network failures into a portable{' '}
              <code style={S.inlineCode}>.echo</code> file, then inspect it on Windows Desktop or
              directly in your browser.
            </p>

            <div className="hero-cta-row" style={S.ctaRow}>
              <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" className="btn-primary" style={S.primaryBtn}>
                <IconDownload size={16} color="#fff" />
                <span>Download Desktop (.exe)</span>
              </a>
              <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={S.secondaryBtn}>
                <IconFileArchive size={15} color={C.brandLight} />
                <span>Get Extension (.zip)</span>
              </a>
              <a href={WEB_VIEWER_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={S.secondaryBtn}>
                <IconGlobe size={15} color={C.info} />
                <span>Open Web Viewer</span>
                <IconArrowRight size={13} color={C.textMuted} />
              </a>
            </div>

            <div style={S.flowStrip}>
              <span style={S.flowStep}>
                <IconRecord size={13} color={C.brandLight} />
                <span>1. Capture in Chrome</span>
              </span>
              <IconArrowRight size={12} color={C.textMuted} />
              <span style={S.flowStep}>
                <IconFileArchive size={13} color={C.textPrimary} />
                <span>2. Export .echo archive</span>
              </span>
              <IconArrowRight size={12} color={C.textMuted} />
              <span style={S.flowStep}>
                <IconReplay size={13} color={C.success} />
                <span>3. Inspect in Desktop or Web</span>
              </span>
            </div>
          </div>
        </section>

        {/* ── Downloads & Access ─────────────────────────────── */}
        <section id="downloads" style={S.bandDeep}>
          <div style={S.container}>
            <div style={S.sectionHead}>
              <div style={S.eyebrow}>DOWNLOADS &amp; ACCESS</div>
              <h2 style={S.sectionTitle}>Every surface, one portable format</h2>
              <p style={S.sectionSub}>
                Download the native Windows installer, load the Chrome extension, or open any{' '}
                <code style={S.inlineCode}>.echo</code> archive in the web viewer.
              </p>
            </div>

            <div className="grid-3" style={S.grid3}>
              <SurfaceCard
                icon={<IconFolderOpen size={20} color={C.brandLight} />}
                badge="Windows x64"
                title="ECHO Desktop"
                subtitle="Native Tauri 2 + Rust Inspector"
                desc="Inspect .echo sessions offline with native file dialogs and automatic .echo file-type association."
                bullets={[
                  'NSIS (.exe) & MSI installers via GitHub Releases',
                  'Zero cloud upload — files stay on disk',
                  'Shared Studio UI with Console & Network filters',
                ]}
                ctaLabel="Download .exe"
                ctaHref={RELEASES_URL}
                primary
              />

              <SurfaceCard
                icon={<IconRecord size={20} color={C.error} />}
                badge="Chrome MV3"
                title="Browser Extension"
                subtitle="WXT Session Recorder"
                desc="Capture rrweb DOM mutations, console logs/errors, and fetch/XHR traces directly from any tab."
                bullets={[
                  'Download extension .zip from GitHub Releases',
                  'Load unpacked in chrome://extensions',
                  'One-click export to compact .echo archive',
                ]}
                ctaLabel="Download Extension .zip"
                ctaHref={RELEASES_URL}
              />

              <SurfaceCard
                icon={<IconGlobe size={20} color={C.info} />}
                badge="Browser"
                title="Web Viewer"
                subtitle="Zero-Install Inspector"
                desc="Drag and drop any .echo file directly into your browser to inspect session metadata, logs, and requests."
                bullets={[
                  'Runs 100% client-side in your browser',
                  'No account, no backend, no uploads',
                  'Or run locally: pnpm --filter @echo/web dev',
                ]}
                ctaLabel="Open Web Viewer"
                ctaHref={WEB_VIEWER_URL}
              />
            </div>
          </div>
        </section>

        {/* ── Application Information & Architecture ─────────── */}
        <section id="architecture" style={S.bandBase}>
          <div style={S.container}>
            <div style={S.sectionHead}>
              <div style={S.eyebrow}>APPLICATION INFORMATION</div>
              <h2 style={S.sectionTitle}>Built for privacy and reproducibility</h2>
              <p style={S.sectionSub}>
                Every <code style={S.inlineCode}>.echo</code> file is a standard ZIP archive with
                NDJSON event streams and a Zod-validated SHA-256 manifest.
              </p>
            </div>

            <div className="grid-2" style={S.grid2}>
              <div style={S.infoPanel}>
                <div style={S.panelTitleRow}>
                  <IconLock size={16} color={C.success} />
                  <span style={S.panelTitle}>Always-On Privacy Redaction</span>
                </div>
                <p style={S.panelDesc}>
                  Privacy rules are enforced before events are persisted or exported — never opt-in.
                </p>
                <div style={S.checkList}>
                  <CheckRow text="Password and sensitive inputs masked by default" />
                  <CheckRow text="Authorization, Cookie, API key, and CSRF headers redacted" />
                  <CheckRow text="URL query secrets (token, jwt, api_key, secret) stripped" />
                  <CheckRow text="Request & response bodies never captured" />
                  <CheckRow text="DOM elements marked [data-echo-private] completely blocked" />
                </div>
              </div>

              <div style={S.infoPanel}>
                <div style={S.panelTitleRow}>
                  <IconFileArchive size={16} color={C.brandLight} />
                  <span style={S.panelTitle}>Archive Structure (.echo v1.0)</span>
                </div>
                <p style={S.panelDesc}>
                  Predictable, inspectable layout verified on load with path-traversal protection and
                  500 MB per-entry limits.
                </p>
                <pre style={S.codeBlock}>{`session.echo
├── manifest.json          # formatVersion, counts, SHA-256 checksums
├── session/
│   ├── metadata.json      # URL, title, timestamps, duration
│   ├── events.ndjson      # rrweb DOM & interaction stream
│   ├── console.ndjson     # console.* & uncaught errors
│   └── network.ndjson     # fetch & XHR timing metadata
└── environment/
    └── browser.json       # browser, OS, viewport, user agent`}</pre>
              </div>
            </div>
          </div>
        </section>

        {/* ── Version Updates & Changelog ────────────────────── */}
        <section id="updates" style={S.bandDeep}>
          <div style={S.container}>
            <div style={S.sectionHead}>
              <div style={S.eyebrow}>VERSION UPDATES</div>
              <h2 style={S.sectionTitle}>Release history &amp; roadmap</h2>
              <p style={S.sectionSub}>
                Automated CI/CD builds Windows desktop installers (<code>.exe</code>) and Chrome
                extension bundles (<code>.zip</code>) on every tagged release.
              </p>
            </div>

            <div className="grid-2" style={S.grid2}>
              {CHANGELOG.map((rel) => (
                <div key={rel.version} style={S.releaseCard}>
                  <div style={S.releaseTop}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={S.releaseVer}>{rel.version}</span>
                      <span style={rel.tag === 'Latest' ? S.tagLatest : S.tagUpcoming}>{rel.tag}</span>
                    </div>
                    <span style={S.releaseDate}>{rel.date}</span>
                  </div>
                  <p style={S.releaseSummary}>{rel.summary}</p>
                  <ul style={S.releaseList}>
                    {rel.items.map((item) => (
                      <li key={item} style={S.releaseItem}>
                        <span style={S.bulletDot} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Open Source & Contributing ─────────────────────── */}
        <section id="opensource" style={S.bandBase}>
          <div style={S.container}>
            <div className="os-grid" style={S.osGrid}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={S.eyebrow}>OPEN SOURCE</div>
                <h2 style={S.sectionTitle}>Contribute to ECHO</h2>
                <p style={S.sectionSub}>
                  ECHO is open source under the Apache 2.0 license. All new features and fixes are
                  tested on the <code style={S.inlineCode}>staging</code> branch before promotion to{' '}
                  <code style={S.inlineCode}>main</code>.
                </p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                  <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn-primary" style={S.primaryBtn}>
                    <IconTerminal size={15} color="#fff" />
                    <span>View Repository</span>
                  </a>
                  <a href={CONTRIBUTING_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={S.secondaryBtn}>
                    <span>Read CONTRIBUTING.md</span>
                    <IconArrowRight size={13} color={C.textMuted} />
                  </a>
                </div>
              </div>

              <div style={S.infoPanel}>
                <div style={S.panelTitleRow}>
                  <IconNetwork size={16} color={C.info} />
                  <span style={S.panelTitle}>Contribution Workflow</span>
                </div>
                <div style={S.checkList}>
                  <CheckRow text="Fork & branch from staging (git checkout -b feat/your-change)" />
                  <CheckRow text="Run pnpm typecheck and pnpm --filter @echo/core test" />
                  <CheckRow text="Open a Pull Request targeting staging for CI verification" />
                  <CheckRow text="Maintainers promote verified staging builds to main & tag releases" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Footer ─────────────────────────────────────────── */}
        <footer style={S.footer}>
          <div style={S.footerInner}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <img src="/logo.png" width={20} height={20} alt="ECHO" style={{ borderRadius: 5 }} />
              <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', color: C.textPrimary }}>
                ECHO
              </span>
              <span style={{ fontSize: 11, color: C.textMuted }}>· Apache-2.0 Open Source</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="nav-link" style={S.footerLink}>
                GitHub
              </a>
              <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" className="nav-link" style={S.footerLink}>
                Releases
              </a>
              <a href={CONTRIBUTING_URL} target="_blank" rel="noopener noreferrer" className="nav-link" style={S.footerLink}>
                Contributing
              </a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SurfaceCard({
  icon,
  badge,
  title,
  subtitle,
  desc,
  bullets,
  ctaLabel,
  ctaHref,
  primary = false,
}: {
  icon: React.ReactNode;
  badge: string;
  title: string;
  subtitle: string;
  desc: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
  primary?: boolean;
}) {
  return (
    <div style={S.surfaceCard}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={S.cardIconBox}>{icon}</div>
        <span style={S.cardBadge}>{badge}</span>
      </div>
      <div>
        <div style={S.cardTitle}>{title}</div>
        <div style={S.cardSubtitle}>{subtitle}</div>
      </div>
      <p style={S.cardDesc}>{desc}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
        {bullets.map((b) => (
          <div key={b} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 12, color: C.textSecondary }}>
            <IconCheck size={13} color={C.success} style={{ marginTop: 2 }} />
            <span>{b}</span>
          </div>
        ))}
      </div>
      <a
        href={ctaHref}
        target="_blank"
        rel="noopener noreferrer"
        className={primary ? 'btn-primary' : 'btn-ghost'}
        style={primary ? S.cardCtaPrimary : S.cardCtaGhost}
      >
        <span>{ctaLabel}</span>
        <IconArrowRight size={13} color={primary ? '#fff' : C.textSecondary} />
      </a>
    </div>
  );
}

function CheckRow({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: C.textSecondary, lineHeight: 1.5 }}>
      <IconCheck size={14} color={C.success} style={{ marginTop: 3 }} />
      <span>{text}</span>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const S: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: C.bg,
    color: C.textPrimary,
    position: 'relative',
    overflowX: 'hidden',
  },
  ambientGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 520,
    background: 'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(255,69,0,0.10) 0%, transparent 100%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  container: {
    maxWidth: 1120,
    margin: '0 auto',
    padding: '0 28px',
    position: 'relative',
    zIndex: 1,
  },

  // Header
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 20,
    backgroundColor: 'rgba(30,32,37,0.88)',
    backdropFilter: 'blur(10px)',
    borderBottom: `1px solid ${C.border}`,
  },
  headerInner: {
    maxWidth: 1120,
    margin: '0 auto',
    padding: '12px 28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
  },
  brandLink: {
    display: 'flex',
    alignItems: 'center',
    gap: 9,
    textDecoration: 'none',
  },
  brandName: {
    fontSize: 15,
    fontWeight: 800,
    letterSpacing: '0.14em',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: C.textPrimary,
  },
  versionPill: {
    fontSize: 10,
    fontWeight: 600,
    color: C.textMuted,
    padding: '2px 7px',
    borderRadius: 99,
    border: `1px solid ${C.border}`,
  },
  nav: { display: 'flex', alignItems: 'center', gap: 22 },
  navLink: {
    fontSize: 12.5,
    fontWeight: 500,
    color: C.textSecondary,
    textDecoration: 'none',
    transition: 'color 150ms',
  },
  headerActions: { display: 'flex', alignItems: 'center', gap: 8 },
  ghostBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '7px 12px',
    borderRadius: 8,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    color: C.textSecondary,
    fontSize: 12,
    fontWeight: 600,
    textDecoration: 'none',
  },
  primaryBtnSm: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '7px 13px',
    borderRadius: 8,
    background: `linear-gradient(135deg, ${C.brand} 0%, ${C.brandLight} 100%)`,
    color: '#fff',
    fontSize: 12,
    fontWeight: 700,
    textDecoration: 'none',
  },

  // Hero
  heroSection: {
    padding: '72px 0 64px',
    position: 'relative',
    zIndex: 1,
  },
  heroBadgeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  releaseBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    fontSize: 11,
    fontWeight: 700,
    color: C.brandLight,
    backgroundColor: 'rgba(255,69,0,0.10)',
    border: '1px solid rgba(255,69,0,0.25)',
    padding: '4px 10px',
    borderRadius: 99,
  },
  metaPill: {
    fontSize: 11,
    fontWeight: 600,
    color: C.textSecondary,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    padding: '4px 10px',
    borderRadius: 99,
  },
  heroTitle: {
    fontSize: 52,
    fontWeight: 800,
    lineHeight: 1.08,
    letterSpacing: '-0.025em',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: C.textPrimary,
    marginBottom: 18,
  },
  heroAccent: {
    background: `linear-gradient(135deg, ${C.brand} 0%, ${C.brandLight} 100%)`,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroLead: {
    fontSize: 16,
    lineHeight: 1.65,
    color: C.textSecondary,
    maxWidth: 640,
    marginBottom: 28,
  },
  inlineCode: {
    fontFamily: "'JetBrains Mono', Consolas, monospace",
    fontSize: 13,
    color: C.textPrimary,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    padding: '1px 6px',
    borderRadius: 5,
  },
  ctaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 28,
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 20px',
    borderRadius: 10,
    background: `linear-gradient(135deg, ${C.brand} 0%, ${C.brandLight} 100%)`,
    color: '#fff',
    fontSize: 13.5,
    fontWeight: 700,
    textDecoration: 'none',
    boxShadow: '0 0 20px rgba(255,69,0,0.28)',
  },
  secondaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 18px',
    borderRadius: 10,
    backgroundColor: C.deep,
    border: `1px solid ${C.borderStrong}`,
    color: C.textPrimary,
    fontSize: 13.5,
    fontWeight: 600,
    textDecoration: 'none',
  },
  flowStrip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
    padding: '10px 16px',
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    borderRadius: 10,
  },
  flowStep: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    fontSize: 12,
    fontWeight: 600,
    color: C.textSecondary,
  },

  // Bands
  bandDeep: {
    backgroundColor: C.deep,
    borderTop: `1px solid ${C.border}`,
    borderBottom: `1px solid ${C.border}`,
    padding: '64px 0',
  },
  bandBase: {
    backgroundColor: C.bg,
    padding: '64px 0',
  },
  sectionHead: { marginBottom: 32 },
  eyebrow: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.14em',
    color: C.brandLight,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: 800,
    letterSpacing: '-0.015em',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: C.textPrimary,
    marginBottom: 8,
  },
  sectionSub: {
    fontSize: 14,
    color: C.textSecondary,
    lineHeight: 1.6,
    maxWidth: 620,
  },

  // Grids
  grid3: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 20,
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 20,
  },
  osGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 32,
    alignItems: 'center',
  },

  // Surface cards
  surfaceCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    padding: 24,
    borderRadius: 14,
    backgroundColor: C.bg,
    border: `1px solid ${C.border}`,
  },
  cardIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBadge: {
    fontSize: 10.5,
    fontWeight: 600,
    color: C.textSecondary,
    padding: '3px 9px',
    borderRadius: 99,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 700,
    color: C.textPrimary,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  cardSubtitle: { fontSize: 12, color: C.textMuted, marginTop: 2 },
  cardDesc: { fontSize: 13, color: C.textSecondary, lineHeight: 1.55 },
  cardCtaPrimary: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    padding: '10px 14px',
    borderRadius: 9,
    background: `linear-gradient(135deg, ${C.brand} 0%, ${C.brandLight} 100%)`,
    color: '#fff',
    fontSize: 12.5,
    fontWeight: 700,
    textDecoration: 'none',
    marginTop: 4,
  },
  cardCtaGhost: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    padding: '10px 14px',
    borderRadius: 9,
    backgroundColor: C.deep,
    border: `1px solid ${C.borderStrong}`,
    color: C.textPrimary,
    fontSize: 12.5,
    fontWeight: 600,
    textDecoration: 'none',
    marginTop: 4,
  },

  // Info panels
  infoPanel: {
    padding: 24,
    borderRadius: 14,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  panelTitleRow: { display: 'flex', alignItems: 'center', gap: 8 },
  panelTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: C.textPrimary,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  panelDesc: { fontSize: 13, color: C.textSecondary, lineHeight: 1.55 },
  checkList: { display: 'flex', flexDirection: 'column', gap: 9, marginTop: 4 },
  codeBlock: {
    padding: '14px 16px',
    borderRadius: 10,
    backgroundColor: C.bg,
    border: `1px solid ${C.border}`,
    fontFamily: "'JetBrains Mono', Consolas, monospace",
    fontSize: 11.5,
    lineHeight: 1.6,
    color: C.textSecondary,
    overflowX: 'auto',
  },

  // Changelog
  releaseCard: {
    padding: 24,
    borderRadius: 14,
    backgroundColor: C.bg,
    border: `1px solid ${C.border}`,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  releaseTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  releaseVer: {
    fontSize: 18,
    fontWeight: 800,
    color: C.textPrimary,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  tagLatest: {
    fontSize: 10.5,
    fontWeight: 700,
    color: C.success,
    backgroundColor: 'rgba(52,211,153,0.10)',
    border: '1px solid rgba(52,211,153,0.25)',
    padding: '2px 8px',
    borderRadius: 99,
  },
  tagUpcoming: {
    fontSize: 10.5,
    fontWeight: 700,
    color: C.brandLight,
    backgroundColor: 'rgba(255,69,0,0.10)',
    border: '1px solid rgba(255,69,0,0.25)',
    padding: '2px 8px',
    borderRadius: 99,
  },
  releaseDate: { fontSize: 12, color: C.textMuted },
  releaseSummary: { fontSize: 13, color: C.textSecondary, lineHeight: 1.55 },
  releaseList: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: 7,
  },
  releaseItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 8,
    fontSize: 12.5,
    color: C.textSecondary,
    lineHeight: 1.5,
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: '50%',
    backgroundColor: C.brandLight,
    marginTop: 7,
    flexShrink: 0,
  },

  // Footer
  footer: {
    borderTop: `1px solid ${C.border}`,
    backgroundColor: C.deep,
    padding: '20px 0',
  },
  footerInner: {
    maxWidth: 1120,
    margin: '0 auto',
    padding: '0 28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  footerLink: {
    fontSize: 12,
    color: C.textMuted,
    textDecoration: 'none',
  },
};

const globalStyles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body {
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #1E2025;
    color: #F0EBE3;
  }
  .nav-link:hover { color: #F0EBE3 !important; }
  .btn-primary:hover { filter: brightness(1.08); transform: translateY(-1px); }
  .btn-ghost:hover { border-color: rgba(255,255,255,0.22) !important; color: #F0EBE3 !important; }
  .btn-primary, .btn-ghost { transition: transform 150ms ease-out, filter 150ms ease-out, border-color 150ms ease-out; }
  .btn-primary:focus-visible, .btn-ghost:focus-visible, .nav-link:focus-visible {
    outline: 2px solid #FF4500;
    outline-offset: 3px;
  }
  @media (max-width: 900px) {
    .grid-3, .grid-2, .os-grid { grid-template-columns: 1fr !important; }
    .landing-nav { display: none !important; }
  }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #181B1F; }
  ::-webkit-scrollbar-thumb { background: #32363F; border-radius: 3px; }
`;
