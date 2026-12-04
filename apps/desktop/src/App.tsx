import { useState, useCallback } from 'react';
import { open } from '@tauri-apps/plugin-dialog';
import { readFile } from '@tauri-apps/plugin-fs';
import { ArchiveReader } from '@echo/core/archive';
import type { EchoArchiveContents } from '@echo/types';
import {
  IconAlertTriangle,
  IconDownload,
  IconFileArchive,
  IconFolderOpen,
  IconLock,
  IconNetwork,
  IconRecord,
  IconReplay,
  IconTerminal,
  SessionViewer,
} from '@echo/ui';

const reader = new ArchiveReader();

const C = {
  bg: '#1E2025',
  surface: '#242830',
  deep: '#181B1F',
  border: 'rgba(255,255,255,0.07)',
  brand: '#FF4500',
  brandLight: '#FF6B35',
  textPrimary: '#F0EBE3',
  textSecondary: '#9A9FA8',
  textMuted: '#5C6370',
  success: '#34D399',
  error: '#FF4D4D',
  info: '#60A5FA',
};

type AppState = 'landing' | 'loading' | 'viewing';

export function App() {
  const [appState, setAppState] = useState<AppState>('landing');
  const [session, setSession] = useState<EchoArchiveContents | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleOpenFile = useCallback(async () => {
    setError(null);
    try {
      const selected = await open({
        filters: [{ name: 'ECHO Session', extensions: ['echo'] }],
        multiple: false,
      });
      if (!selected || typeof selected !== 'string') return;

      setAppState('loading');
      const bytes = await readFile(selected);
      const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      const contents = await reader.read(buffer);
      setSession(contents);
      setAppState('viewing');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'string'
            ? err
            : 'Failed to open file';
      setError(msg);
      setAppState('landing');
    }
  }, []);

  if (appState === 'viewing' && session) {
    return (
      <SessionViewer
        session={session}
        onClose={() => { setSession(null); setAppState('landing'); }}
      />
    );
  }

  return (
    <>
      <style>{globalStyles}</style>
      <div style={S.page}>
        <div style={S.ambientGlow} />

        {/* ── Flush top bar ─────────────────────────────────── */}
        <header style={S.header}>
          <div style={S.headerInner}>
            <div style={S.brandRow}>
              <img
                src="/logo.png"
                width={28}
                height={28}
                alt="ECHO"
                style={{ borderRadius: 7, objectFit: 'cover' }}
              />
              <span style={S.brandName}>ECHO</span>
              <span style={S.versionTag}>Desktop</span>
            </div>
            <span style={S.statusPill}>
              <IconLock size={11} color={C.success} />
              <span>Offline Inspector</span>
            </span>
          </div>
        </header>

        {/* ── Main studio workspace ─────────────────────────── */}
        <main style={S.main}>
          <div className="echo-desktop-grid" style={S.heroGrid}>

            {/* Left: Narrative & 3-step workflow */}
            <div style={S.heroLeft}>
              <div style={S.eyebrow}>DESKTOP SESSION INSPECTOR</div>
              <h1 style={S.headline}>
                Inspect every bug.
                <br />
                <span style={S.headlineAccent}>Zero cloud upload.</span>
              </h1>
              <p style={S.lead}>
                Open any <code style={S.inlineCode}>.echo</code> archive recorded with the ECHO
                browser extension to inspect DOM snapshots, console logs, and network traces
                directly on your machine.
              </p>

              <div style={S.stepsList}>
                <StepItem
                  num="01"
                  icon={<IconRecord size={15} color={C.brandLight} />}
                  title="Record in Chrome"
                  desc="Start the ECHO extension, reproduce the issue, then click Stop."
                />
                <StepItem
                  num="02"
                  icon={<IconDownload size={15} color={C.textPrimary} />}
                  title="Export .echo file"
                  desc="Save the portable session archive directly from your browser."
                />
                <StepItem
                  num="03"
                  icon={<IconReplay size={15} color={C.success} />}
                  title="Open & inspect"
                  desc="Select the .echo file on the right to inspect every captured event."
                />
              </div>
            </div>

            {/* Right: Native file picker surface */}
            <div style={S.heroRight}>
              <div style={S.pickerSurface}>
                <div style={S.iconBadge}>
                  <IconFileArchive size={26} color={C.brandLight} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={S.pickerTitle}>
                    Open a <code style={S.extCode}>.echo</code> session
                  </div>
                  <div style={S.pickerDesc}>
                    Choose an exported archive from your filesystem
                  </div>
                </div>

                {appState === 'loading' ? (
                  <div style={S.loadingRow}>
                    <div style={S.spinner} />
                    <span style={{ fontSize: 13, color: C.textSecondary }}>Processing session…</span>
                  </div>
                ) : (
                  <OpenButton onClick={() => void handleOpenFile()} />
                )}
              </div>

              {error && (
                <div style={S.errorBox}>
                  <IconAlertTriangle size={14} color={C.error} />
                  <span>{error}</span>
                </div>
              )}
            </div>

          </div>
        </main>

        {/* ── Bottom capability strip ───────────────────────── */}
        <section style={S.capSection}>
          <div style={S.capGrid}>
            <CapabilityItem
              icon={<IconReplay size={16} color={C.brandLight} />}
              title="DOM Replay"
              desc="Full rrweb DOM event stream ready for timeline inspection."
            />
            <CapabilityItem
              icon={<IconTerminal size={16} color={C.error} />}
              title="Console & Stacks"
              desc="Filterable logs, warnings, and errors with stack traces."
            />
            <CapabilityItem
              icon={<IconNetwork size={16} color={C.info} />}
              title="Network Trace"
              desc="Fetch and XHR requests with status codes and timings."
            />
          </div>
        </section>

        {/* ── Footer ────────────────────────────────────────── */}
        <footer style={S.footer}>
          <span style={S.footerText}>
            <IconLock size={11} color={C.success} />
            <span>Files are opened locally. Nothing leaves your machine.</span>
          </span>
        </footer>
      </div>
    </>
  );
}

// ── Components ────────────────────────────────────────────────────────────────

function OpenButton({ onClick }: { onClick: () => void }) {
  const [pressed, setPressed] = useState(false);
  const [hovered, setHovered] = useState(false);
  return (
    <button
      className="echo-open-btn"
      style={{
        width: '100%',
        padding: '12px 20px',
        background: `linear-gradient(135deg, ${C.brand} 0%, ${C.brandLight} 100%)`,
        color: '#fff',
        border: 'none',
        borderRadius: 10,
        fontSize: 13,
        fontWeight: 700,
        cursor: 'pointer',
        letterSpacing: '0.02em',
        fontFamily: "'DM Sans', system-ui, sans-serif",
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        boxShadow: hovered ? '0 0 24px rgba(255,69,0,0.42)' : '0 0 14px rgba(255,69,0,0.22)',
        transform: pressed ? 'translateY(1px)' : hovered ? 'translateY(-1px)' : 'translateY(0)',
        transition: 'transform 160ms ease-out, box-shadow 160ms ease-out',
        outline: 'none',
      }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setPressed(false); }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
    >
      <IconFolderOpen size={16} color="#fff" />
      <span>Browse for .echo file</span>
    </button>
  );
}

function StepItem({
  num,
  icon,
  title,
  desc,
}: {
  num: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div style={S.stepItem}>
      <div style={S.stepIconBox}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={S.stepHeader}>
          <span style={S.stepNum}>{num}</span>
          <span style={S.stepTitle}>{title}</span>
        </div>
        <div style={S.stepDesc}>{desc}</div>
      </div>
    </div>
  );
}

function CapabilityItem({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div style={S.capItem}>
      <div style={S.capHeader}>
        {icon}
        <span style={S.capTitle}>{title}</span>
      </div>
      <p style={S.capDesc}>{desc}</p>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const S: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: C.bg,
    color: C.textPrimary,
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflowX: 'hidden',
  },
  ambientGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 360,
    background: 'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(255,69,0,0.08) 0%, transparent 100%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  header: {
    borderBottom: `1px solid ${C.border}`,
    position: 'relative',
    zIndex: 1,
    flexShrink: 0,
  },
  headerInner: {
    maxWidth: 1080,
    margin: '0 auto',
    padding: '12px 28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: { display: 'flex', alignItems: 'center', gap: 10 },
  brandName: {
    fontSize: 15,
    fontWeight: 800,
    letterSpacing: '0.14em',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: C.textPrimary,
  },
  versionTag: {
    fontSize: 10,
    fontWeight: 600,
    color: C.textMuted,
    padding: '2px 7px',
    borderRadius: 99,
    border: `1px solid ${C.border}`,
  },
  statusPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    fontSize: 11,
    fontWeight: 600,
    color: C.success,
    backgroundColor: 'rgba(52,211,153,0.08)',
    border: '1px solid rgba(52,211,153,0.22)',
    padding: '3px 10px',
    borderRadius: 99,
  },

  main: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
    overflow: 'auto',
  },
  heroGrid: {
    maxWidth: 1080,
    width: '100%',
    margin: '0 auto',
    padding: '32px 28px',
    display: 'grid',
    gridTemplateColumns: '1.05fr 0.95fr',
    gap: 48,
    alignItems: 'center',
  },
  heroLeft: { display: 'flex', flexDirection: 'column', gap: 16 },
  eyebrow: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.14em',
    color: C.brandLight,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  headline: {
    fontSize: 38,
    fontWeight: 800,
    lineHeight: 1.12,
    letterSpacing: '-0.02em',
    color: C.textPrimary,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  headlineAccent: {
    background: `linear-gradient(135deg, ${C.brand} 0%, ${C.brandLight} 100%)`,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  lead: {
    fontSize: 13.5,
    lineHeight: 1.6,
    color: C.textSecondary,
    maxWidth: 460,
  },
  inlineCode: {
    fontFamily: "'JetBrains Mono', Consolas, monospace",
    fontSize: 12,
    color: C.textPrimary,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    padding: '1px 6px',
    borderRadius: 5,
  },

  stepsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    marginTop: 6,
    paddingTop: 16,
    borderTop: `1px solid ${C.border}`,
  },
  stepItem: { display: 'flex', alignItems: 'flex-start', gap: 12 },
  stepIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 1,
  },
  stepHeader: { display: 'flex', alignItems: 'center', gap: 8 },
  stepNum: {
    fontSize: 10,
    fontWeight: 800,
    color: C.brandLight,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    letterSpacing: '0.06em',
  },
  stepTitle: { fontSize: 13, fontWeight: 600, color: C.textPrimary },
  stepDesc: { fontSize: 12, color: C.textSecondary, lineHeight: 1.45, marginTop: 2 },

  heroRight: { display: 'flex', flexDirection: 'column', gap: 12 },
  pickerSurface: {
    backgroundColor: C.deep,
    border: `1.5px dashed rgba(255,255,255,0.14)`,
    borderRadius: 16,
    padding: '36px 28px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 18,
  },
  iconBadge: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: C.surface,
    border: `1px solid ${C.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: C.textPrimary,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  extCode: {
    fontFamily: "'JetBrains Mono', Consolas, monospace",
    fontSize: 14,
    color: C.brandLight,
    backgroundColor: 'rgba(255,69,0,0.10)',
    padding: '1px 6px',
    borderRadius: 5,
  },
  pickerDesc: { fontSize: 12, color: C.textSecondary, marginTop: 4 },
  loadingRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: '10px',
  },
  spinner: {
    width: 22,
    height: 22,
    borderRadius: '50%',
    border: '2.5px solid rgba(255,255,255,0.08)',
    borderTopColor: C.brand,
    animation: 'echoSpin 0.8s linear infinite',
  },
  errorBox: {
    padding: '10px 14px',
    backgroundColor: 'rgba(255,77,77,0.08)',
    border: '1px solid rgba(255,77,77,0.22)',
    borderRadius: 10,
    color: '#FF8080',
    fontSize: 12,
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },

  capSection: {
    borderTop: `1px solid ${C.border}`,
    backgroundColor: C.deep,
    position: 'relative',
    zIndex: 1,
    flexShrink: 0,
  },
  capGrid: {
    maxWidth: 1080,
    margin: '0 auto',
    padding: '18px 28px',
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 28,
  },
  capItem: { display: 'flex', flexDirection: 'column', gap: 5 },
  capHeader: { display: 'flex', alignItems: 'center', gap: 8 },
  capTitle: {
    fontSize: 12.5,
    fontWeight: 700,
    color: C.textPrimary,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  capDesc: { fontSize: 11.5, lineHeight: 1.5, color: C.textSecondary },

  footer: {
    borderTop: `1px solid ${C.border}`,
    backgroundColor: C.deep,
    padding: '10px 28px',
    display: 'flex',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 1,
    flexShrink: 0,
  },
  footerText: {
    fontSize: 11,
    color: C.textMuted,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
  },
};

const globalStyles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { height: 100%; }
  body {
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #1E2025;
    color: #F0EBE3;
  }
  @keyframes echoSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .echo-open-btn:focus-visible { outline: 2px solid #FF4500 !important; outline-offset: 3px; }
  @media (max-width: 780px) {
    .echo-desktop-grid { grid-template-columns: 1fr !important; gap: 28px !important; }
  }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #181B1F; }
  ::-webkit-scrollbar-thumb { background: #32363F; border-radius: 3px; }
`;
