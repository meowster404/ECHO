import { useState, useCallback } from 'react';
import { ArchiveReader } from '@echo/core/archive';
import type { EchoArchiveContents } from '@echo/types';
import {
  IconAlertTriangle,
  IconDownload,
  IconLock,
  IconNetwork,
  IconRecord,
  IconReplay,
  IconTerminal,
  SessionViewer,
} from '@echo/ui';
import { DropZone } from './components/DropZone.js';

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

export function App() {
  const [session, setSession] = useState<EchoArchiveContents | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const buffer = await file.arrayBuffer();
      const contents = await reader.read(buffer);
      setSession(contents);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open session file');
    } finally {
      setLoading(false);
    }
  }, []);

  if (session) {
    return <SessionViewer session={session} onClose={() => setSession(null)} />;
  }

  return (
    <>
      <style>{globalStyles}</style>
      <div style={S.page}>
        {/* Ambient top glow */}
        <div style={S.ambientGlow} />

        {/* ── Full-bleed top navigation bar ─────────────────── */}
        <header style={S.header}>
          <div style={S.headerInner}>
            <div style={S.brandRow}>
              <img
                src="/logo.png"
                width={30}
                height={30}
                alt="ECHO"
                style={{ borderRadius: 8, objectFit: 'cover' }}
              />
              <span style={S.brandName}>ECHO</span>
              <span style={S.versionTag}>v1.0</span>
            </div>
            <div style={S.headerRight}>
              <span style={S.statusPill}>
                <IconLock size={11} color={C.success} />
                <span>Local-only</span>
              </span>
              <span style={S.headerMeta}>Chrome Extension + Desktop</span>
            </div>
          </div>
        </header>

        {/* ── Main workspace directly on canvas ─────────────── */}
        <main style={S.main}>
          <div className="echo-hero-grid" style={S.heroGrid}>

            {/* Left: Narrative & 3-step workflow */}
            <div style={S.heroLeft}>
              <div style={S.eyebrow}>DEBUG SESSION REPLAY</div>
              <h1 style={S.headline}>
                Capture once.
                <br />
                <span style={S.headlineAccent}>Replay anywhere.</span>
              </h1>
              <p style={S.lead}>
                Record DOM state, console errors, and network activity from any browser tab into a
                portable <code style={S.inlineCode}>.echo</code> archive — then inspect it here
                without uploading a single byte.
              </p>

              {/* 3-step workflow rail */}
              <div style={S.stepsList}>
                <StepItem
                  num="01"
                  icon={<IconRecord size={15} color={C.brandLight} />}
                  title="Record in browser"
                  desc="Start the ECHO Chrome extension, reproduce the bug, and stop."
                />
                <StepItem
                  num="02"
                  icon={<IconDownload size={15} color={C.textPrimary} />}
                  title="Export .echo archive"
                  desc="Download a self-contained ZIP with masked inputs and redacted headers."
                />
                <StepItem
                  num="03"
                  icon={<IconReplay size={15} color={C.success} />}
                  title="Inspect locally"
                  desc="Drop the file on the right or open it in the ECHO desktop app."
                />
              </div>
            </div>

            {/* Right: DropZone */}
            <div style={S.heroRight}>
              <DropZone onFile={(f) => void handleFile(f)} loading={loading} />
              {error && (
                <div style={S.errorBox}>
                  <IconAlertTriangle size={14} color={C.error} />
                  <span>{error}</span>
                </div>
              )}
            </div>

          </div>
        </main>

        {/* ── Full-bleed bottom capability strip ────────────── */}
        <section style={S.capSection}>
          <div className="echo-cap-grid" style={S.capGrid}>
            <CapabilityItem
              icon={<IconReplay size={17} color={C.brandLight} />}
              title="DOM Replay"
              desc="Reconstruct exact DOM mutations and page state at any point in the session."
            />
            <CapabilityItem
              icon={<IconTerminal size={17} color={C.error} />}
              title="Console & Stacks"
              desc="Inspect logs, warnings, and uncaught exceptions with full stack traces."
            />
            <CapabilityItem
              icon={<IconNetwork size={17} color={C.info} />}
              title="Network Trace"
              desc="Every fetch and XHR call with status codes, timings, and failure details."
            />
          </div>
        </section>

        {/* ── Footer ────────────────────────────────────────── */}
        <footer style={S.footer}>
          <div style={S.footerInner}>
            <span style={S.footerText}>
              <IconLock size={12} color={C.success} />
              <span>Sessions are processed entirely in your browser. Nothing is uploaded.</span>
            </span>
          </div>
        </footer>
      </div>
    </>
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
      <div style={S.stepIconCol}>
        <div style={S.stepIconBox}>{icon}</div>
      </div>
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
    height: 420,
    background: 'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(255,69,0,0.09) 0%, transparent 100%)',
    pointerEvents: 'none',
    zIndex: 0,
  },

  // Header
  header: {
    borderBottom: `1px solid ${C.border}`,
    position: 'relative',
    zIndex: 1,
  },
  headerInner: {
    maxWidth: 1120,
    margin: '0 auto',
    padding: '14px 28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  brandRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  brandName: {
    fontSize: 16,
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
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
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
  headerMeta: {
    fontSize: 12,
    color: C.textMuted,
  },

  // Main hero
  main: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },
  heroGrid: {
    maxWidth: 1120,
    width: '100%',
    margin: '0 auto',
    padding: '48px 28px',
    display: 'grid',
    gridTemplateColumns: '1.05fr 0.95fr',
    gap: 56,
    alignItems: 'center',
  },
  heroLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.14em',
    color: C.brandLight,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  headline: {
    fontSize: 42,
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
    fontSize: 14,
    lineHeight: 1.65,
    color: C.textSecondary,
    maxWidth: 480,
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

  // Steps
  stepsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    marginTop: 8,
    paddingTop: 18,
    borderTop: `1px solid ${C.border}`,
  },
  stepItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepIconCol: {
    paddingTop: 2,
  },
  stepIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  stepNum: {
    fontSize: 10,
    fontWeight: 800,
    color: C.brandLight,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    letterSpacing: '0.06em',
  },
  stepTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: C.textPrimary,
  },
  stepDesc: {
    fontSize: 12,
    color: C.textSecondary,
    lineHeight: 1.5,
    marginTop: 2,
  },

  heroRight: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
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

  // Bottom capability strip
  capSection: {
    borderTop: `1px solid ${C.border}`,
    backgroundColor: C.deep,
    position: 'relative',
    zIndex: 1,
  },
  capGrid: {
    maxWidth: 1120,
    margin: '0 auto',
    padding: '24px 28px',
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 32,
  },
  capItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  capHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  capTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: C.textPrimary,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  capDesc: {
    fontSize: 12,
    lineHeight: 1.55,
    color: C.textSecondary,
  },

  // Footer
  footer: {
    borderTop: `1px solid ${C.border}`,
    backgroundColor: C.deep,
    position: 'relative',
    zIndex: 1,
  },
  footerInner: {
    maxWidth: 1120,
    margin: '0 auto',
    padding: '12px 28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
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
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
    background: #1E2025;
    color: #F0EBE3;
  }
  @media (max-width: 820px) {
    .echo-hero-grid {
      grid-template-columns: 1fr !important;
      gap: 32px !important;
      padding: 32px 20px !important;
    }
    .echo-cap-grid {
      grid-template-columns: 1fr !important;
      gap: 20px !important;
    }
  }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: #181B1F; }
  ::-webkit-scrollbar-thumb { background: #32363F; border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: #3E4350; }
`;
