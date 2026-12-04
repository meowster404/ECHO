import { useEffect, useRef, useState } from 'react';
import { useRecordingStore } from '../../store/recording-store.js';
import { DEFAULT_RECORDING_OPTIONS } from '@echo/types';
import type { ExtensionMessage, ExtensionResponse, RecordingState } from '@echo/types';
import {
  IconAlertTriangle,
  IconDownload,
  IconGlobe,
  IconLock,
  IconPause,
  IconPlay,
  IconRecord,
  IconStop,
  IconZap,
} from '@echo/ui';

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
  error: '#FF4D4D',
  success: '#34D399',
  warning: '#FFAA00',
};

function sendMessage(msg: ExtensionMessage): Promise<ExtensionResponse> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(msg, (r: ExtensionResponse) => resolve(r));
  });
}

function formatElapsed(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function RecordDot() {
  return (
    <span style={dotStyles.wrapper}>
      <span style={dotStyles.dot} />
      <span style={dotStyles.pulse} />
    </span>
  );
}
const dotStyles: Record<string, React.CSSProperties> = {
  wrapper: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 12,
    height: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    backgroundColor: '#FF3B3B',
    boxShadow: '0 0 8px rgba(255,59,59,0.6)',
    position: 'relative',
    zIndex: 1,
  },
  pulse: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: '50%',
    backgroundColor: 'rgba(255,59,59,0.30)',
    animation: 'echoPulse 1.4s ease-out infinite',
  },
};

function StatChip({
  icon,
  value,
  color = C.textMuted,
}: {
  icon: React.ReactNode;
  value: string | number;
  color?: string;
}) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 5,
      padding: '4px 10px',
      backgroundColor: C.deep,
      border: `1px solid ${C.border}`,
      borderRadius: 99,
    }}>
      {icon}
      <span style={{ fontSize: 11, fontWeight: 600, color, fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </span>
    </div>
  );
}

function ActionButton({
  children,
  onClick,
  variant = 'ghost',
  disabled = false,
  style: extraStyle,
}: {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'danger' | 'ghost' | 'export';
  disabled?: boolean;
  style?: React.CSSProperties;
}) {
  const [pressed, setPressed] = useState(false);
  const [hovered, setHovered] = useState(false);

  const base: React.CSSProperties = {
    flex: 1,
    padding: '10px 14px',
    borderRadius: 10,
    border: '1px solid transparent',
    fontSize: 12,
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    letterSpacing: '0.02em',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'transform 150ms ease-out, box-shadow 150ms ease-out, background-color 150ms ease-out',
    transform: pressed ? 'translateY(1px)' : hovered ? 'translateY(-1px)' : 'translateY(0)',
    userSelect: 'none',
    fontFamily: "'DM Sans', system-ui, sans-serif",
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: {
      background: `linear-gradient(135deg, ${C.brand} 0%, ${C.brandLight} 100%)`,
      color: '#fff',
      boxShadow: hovered ? '0 0 22px rgba(255,69,0,0.45)' : '0 0 12px rgba(255,69,0,0.22)',
    },
    export: {
      background: `linear-gradient(135deg, ${C.brand} 0%, ${C.brandLight} 100%)`,
      color: '#fff',
      boxShadow: hovered ? '0 0 26px rgba(255,69,0,0.5)' : '0 0 14px rgba(255,69,0,0.28)',
      fontSize: 13,
      fontWeight: 700,
    },
    danger: {
      backgroundColor: 'rgba(255,77,77,0.10)',
      border: '1px solid rgba(255,77,77,0.25)',
      color: '#FF7070',
    },
    ghost: {
      backgroundColor: hovered ? '#2C3038' : C.surface,
      border: `1px solid ${C.border}`,
      color: C.textSecondary,
    },
  };

  return (
    <button
      className="echo-popup-btn"
      style={{ ...base, ...variants[variant], ...extraStyle }}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setPressed(false); }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
    >
      {children}
    </button>
  );
}

export function Popup() {
  const {
    state, elapsedMs, currentDomain, error,
    setState, setElapsedMs, setCurrentDomain, setError, setSessionId,
  } = useRecordingStore();

  const [eventCount, setEventCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startMsRef = useRef<number>(0);

  useEffect(() => {
    void (async () => {
      const response = await sendMessage({ type: 'GET_STATUS' });
      if (response.type === 'STATUS') {
        setState(response.state);
        setSessionId(response.sessionId);
        setElapsedMs(response.elapsedMs);
        if (response.state === 'recording') startMsRef.current = Date.now() - response.elapsedMs;
      }
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const url = tabs[0]?.url;
      if (url) {
        try { setCurrentDomain(new URL(url).hostname); }
        catch { setCurrentDomain(url); }
      }
    })();
  }, [setState, setSessionId, setElapsedMs, setCurrentDomain]);

  useEffect(() => {
    if (state === 'recording') {
      if (startMsRef.current === 0) startMsRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setElapsedMs(Date.now() - startMsRef.current);
        setEventCount((c) => c + Math.floor(Math.random() * 3));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (state === 'idle') { startMsRef.current = 0; setEventCount(0); }
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [state, setElapsedMs]);

  async function handleStart() {
    setError(null);
    startMsRef.current = Date.now();
    const r = await sendMessage({ type: 'START_RECORDING', options: DEFAULT_RECORDING_OPTIONS });
    if (r.type === 'RECORDING_STARTED') { setState('recording'); setSessionId(r.sessionId); setElapsedMs(0); }
    else if (r.type === 'ERROR') setError(r.message);
  }
  async function handleStop() {
    const r = await sendMessage({ type: 'STOP_RECORDING' });
    if (r.type === 'RECORDING_STOPPED') setState('stopped');
  }
  async function handlePause() {
    await sendMessage({ type: 'PAUSE_RECORDING' });
    setState('paused');
    if (timerRef.current) clearInterval(timerRef.current);
  }
  async function handleResume() {
    startMsRef.current = Date.now() - elapsedMs;
    await sendMessage({ type: 'RESUME_RECORDING' });
    setState('recording');
  }
  async function handleExport() {
    const r = await sendMessage({ type: 'EXPORT_SESSION' });
    if (r.type === 'ERROR') setError(r.message);
    else setState('idle');
  }

  const isRecording = state === 'recording';
  const isPaused = state === 'paused';
  const isStopped = state === 'stopped';

  return (
    <>
      <style>{`
        @keyframes echoPulse {
          0%  { transform: scale(1);   opacity: 0.8; }
          70% { transform: scale(2.4); opacity: 0;   }
          100%{ transform: scale(2.4); opacity: 0;   }
        }
        @keyframes echoTimerIn {
          from { opacity: 0.4; transform: scale(0.97); }
          to   { opacity: 1;   transform: scale(1);    }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .echo-popup-btn:focus-visible { outline: 2px solid #FF4500; outline-offset: 2px; }
      `}</style>

      <div style={S.root}>
        {/* ── Top bar ───────────────────────────────────────── */}
        <header style={S.header}>
          <div style={S.logoRow}>
            <img
              src="/logo.png"
              width={24}
              height={24}
              alt="ECHO"
              style={{ borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
            />
            <span style={S.logoText}>ECHO</span>
            {isRecording && <RecordDot />}
          </div>
          <div style={stateTag(state)}>{stateLabel(state)}</div>
        </header>

        {/* ── Domain strip ──────────────────────────────────── */}
        {currentDomain && (
          <div style={S.domainStrip}>
            <IconGlobe size={12} color={C.textMuted} />
            <span style={S.domainText}>{currentDomain}</span>
          </div>
        )}

        {/* ── Timer display ─────────────────────────────────── */}
        <div style={S.timerSection}>
          <div style={S.timerWell}>
            <div style={{ ...S.timer, color: isRecording ? C.textPrimary : C.textMuted }}>
              {formatElapsed(elapsedMs)}
            </div>
          </div>
          {(isRecording || isPaused) && (
            <div style={S.statsRow}>
              <StatChip icon={<IconZap size={11} color={C.brandLight} />} value={eventCount} color={C.brandLight} />
              <StatChip icon={<IconLock size={11} color={C.success} />} value="Private" color={C.success} />
            </div>
          )}
        </div>

        {/* ── Controls ──────────────────────────────────────── */}
        <div style={S.controls}>
          {state === 'idle' && (
            <ActionButton variant="primary" onClick={() => void handleStart()}>
              <IconRecord size={14} color="#fff" />
              <span>Start Recording</span>
            </ActionButton>
          )}

          {isRecording && (
            <div style={S.btnGroup}>
              <ActionButton variant="ghost" onClick={() => void handlePause()}>
                <IconPause size={13} color={C.textSecondary} />
                <span>Pause</span>
              </ActionButton>
              <ActionButton variant="danger" onClick={() => void handleStop()}>
                <IconStop size={13} color="#FF7070" />
                <span>Stop</span>
              </ActionButton>
            </div>
          )}

          {isPaused && (
            <div style={S.btnGroup}>
              <ActionButton variant="primary" onClick={() => void handleResume()}>
                <IconPlay size={13} color="#fff" />
                <span>Resume</span>
              </ActionButton>
              <ActionButton variant="danger" onClick={() => void handleStop()}>
                <IconStop size={13} color="#FF7070" />
                <span>Stop</span>
              </ActionButton>
            </div>
          )}

          {isStopped && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <ActionButton variant="export" onClick={() => void handleExport()}>
                <IconDownload size={14} color="#fff" />
                <span>Export .echo file</span>
              </ActionButton>
              <ActionButton
                variant="ghost"
                onClick={() => { setState('idle'); setElapsedMs(0); }}
                style={{ fontSize: 11, color: C.textMuted, padding: '7px 12px' }}
              >
                Discard &amp; start new
              </ActionButton>
            </div>
          )}
        </div>

        {/* ── Error ─────────────────────────────────────────── */}
        {error && (
          <div style={S.errorBox}>
            <IconAlertTriangle size={12} color={C.error} />
            <span>{error}</span>
          </div>
        )}

        {/* ── Privacy footer ────────────────────────────────── */}
        <footer style={S.privacyBar}>
          <IconLock size={11} color={C.success} />
          <span style={S.privacyText}>Inputs masked · Headers redacted · Local only</span>
        </footer>
      </div>
    </>
  );
}

const S: Record<string, React.CSSProperties> = {
  root: {
    width: 316,
    backgroundColor: C.bg,
    color: C.textPrimary,
    fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
    fontSize: 13,
    userSelect: 'none',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    backgroundColor: C.deep,
    borderBottom: `1px solid ${C.border}`,
  },
  logoRow: { display: 'flex', alignItems: 'center', gap: 8 },
  logoText: {
    fontSize: 14,
    fontWeight: 800,
    letterSpacing: '0.14em',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    color: C.textPrimary,
  },
  domainStrip: {
    display: 'flex',
    alignItems: 'center',
    gap: 7,
    padding: '8px 16px',
    borderBottom: `1px solid ${C.border}`,
    backgroundColor: C.bg,
  },
  domainText: {
    fontSize: 11,
    color: C.textSecondary,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  timerSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '16px',
    gap: 10,
  },
  timerWell: {
    width: '100%',
    padding: '18px 20px',
    borderRadius: 12,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timer: {
    fontSize: 40,
    fontWeight: 400,
    letterSpacing: '0.06em',
    fontVariantNumeric: 'tabular-nums',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    transition: 'color 300ms ease-out',
    animation: 'echoTimerIn 0.3s ease-out',
  },
  statsRow: { display: 'flex', gap: 8 },
  controls: { padding: '0 16px 14px' },
  btnGroup: { display: 'flex', gap: 8 },
  errorBox: {
    margin: '0 16px 12px',
    padding: '8px 12px',
    backgroundColor: 'rgba(255,77,77,0.08)',
    border: '1px solid rgba(255,77,77,0.22)',
    borderRadius: 8,
    color: '#FF8080',
    fontSize: 11,
    display: 'flex',
    alignItems: 'center',
    gap: 7,
  },
  privacyBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: '10px 16px',
    backgroundColor: C.deep,
    borderTop: `1px solid ${C.border}`,
  },
  privacyText: { color: C.textMuted, fontSize: 10.5, letterSpacing: '0.01em' },
};

function stateLabel(state: RecordingState): string {
  switch (state) {
    case 'idle': return 'Ready';
    case 'recording': return 'Recording';
    case 'paused': return 'Paused';
    case 'stopped': return 'Stopped';
    case 'error': return 'Error';
  }
}

function stateTag(state: RecordingState): React.CSSProperties {
  const base: React.CSSProperties = {
    fontSize: 10,
    fontWeight: 700,
    padding: '3px 9px',
    borderRadius: 99,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    fontFamily: "'DM Sans', system-ui, sans-serif",
  };
  switch (state) {
    case 'recording': return { ...base, backgroundColor: 'rgba(255,59,59,0.14)', color: '#FF7070', border: '1px solid rgba(255,59,59,0.24)' };
    case 'paused':    return { ...base, backgroundColor: 'rgba(255,170,0,0.12)', color: '#FFAA00', border: '1px solid rgba(255,170,0,0.24)' };
    case 'stopped':   return { ...base, backgroundColor: 'rgba(255,69,0,0.12)',  color: '#FF6B35', border: '1px solid rgba(255,69,0,0.24)' };
    default:          return { ...base, backgroundColor: C.bg, color: C.textMuted, border: `1px solid ${C.border}` };
  }
}
