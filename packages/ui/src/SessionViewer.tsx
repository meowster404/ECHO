import { useState } from 'react';
import type { EchoArchiveContents, EchoEvent } from '@echo/types';
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCamera,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconClock,
  IconClose,
  IconGlobe,
  IconLayers,
  IconNetwork,
  IconReplay,
  IconSearch,
  IconTerminal,
  IconZap,
} from './icons.js';

// ── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  bg: '#1E2025',
  surface: '#242830',
  deep: '#181B1F',
  hover: '#2C3038',
  border: 'rgba(255,255,255,0.07)',
  borderStrong: 'rgba(255,255,255,0.12)',
  brand: '#FF4500',
  brandLight: '#FF6B35',
  textPrimary: '#F0EBE3',
  textSecondary: '#9A9FA8',
  textMuted: '#5C6370',
  textValue: '#C8CDD5',
  error: '#FF4D4D',
  errorBg: 'rgba(255,77,77,0.08)',
  errorBorder: 'rgba(255,77,77,0.28)',
  warning: '#FFAA00',
  warningBg: 'rgba(255,170,0,0.08)',
  success: '#34D399',
  info: '#60A5FA',
};

interface SessionViewerProps {
  session: EchoArchiveContents;
  onClose: () => void;
}

type Tab = 'overview' | 'console' | 'network' | 'timeline';

export function SessionViewer({ session, onClose }: SessionViewerProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [search, setSearch] = useState('');

  const { manifest } = session;
  const consoleEvents = (session.consoleEvents as EchoEvent[]).filter(
    (e) => !search || (e.type === 'console' && e.message.toLowerCase().includes(search.toLowerCase()))
  );
  const networkEvents = (session.networkEvents as EchoEvent[]).filter(
    (e) => !search || (e.type === 'network' && e.url.toLowerCase().includes(search.toLowerCase()))
  );
  const errorCount = (session.consoleEvents as EchoEvent[]).filter(
    (e) => e.type === 'console' && e.level === 'error'
  ).length;
  const failedRequests = (session.networkEvents as EchoEvent[]).filter(
    (e) => e.type === 'network' && e.failed
  ).length;

  return (
    <>
      <style>{viewerStyles}</style>
      <div style={S.root}>

        {/* ── Top bar ─────────────────────────────────────────── */}
        <header style={S.topBar}>
          <div style={S.topLeft}>
            <img
              src="/logo.png"
              width={26}
              height={26}
              alt="ECHO"
              style={{ borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
            />
            <div style={S.sessionInfo}>
              <span style={S.sessionTitle}>
                {manifest.application.title || manifest.application.url}
              </span>
              <span style={S.sessionMeta}>
                {new Date(manifest.createdAt).toLocaleString()} · {formatDuration(manifest.durationMs)}
              </span>
            </div>
          </div>

          <div style={S.topRight}>
            <a
              className="viewer-url"
              href={manifest.application.url}
              target="_blank"
              rel="noopener noreferrer"
              style={S.urlBadge}
              title={manifest.application.url}
            >
              <IconGlobe size={12} color={C.textSecondary} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {truncate(manifest.application.url, 40)}
              </span>
            </a>
            <button
              className="viewer-close"
              style={S.closeBtn}
              onClick={onClose}
              aria-label="Close session"
              title="Close session"
            >
              <IconClose size={14} color={C.textSecondary} />
            </button>
          </div>
        </header>

        {/* ── Stats strip ─────────────────────────────────────── */}
        <div style={S.statsBar}>
          <StatItem label="DOM Events" value={manifest.counts.rrwebEvents} icon={<IconZap size={13} color={C.brandLight} />} />
          <StatDivider />
          <StatItem label="Console" value={manifest.counts.consoleEvents} icon={<IconTerminal size={13} color={C.textSecondary} />} />
          <StatDivider />
          <StatItem label="Network" value={manifest.counts.networkEvents} icon={<IconNetwork size={13} color={C.info} />} />
          <StatDivider />
          <StatItem
            label="Errors"
            value={errorCount}
            icon={<IconAlertCircle size={13} color={errorCount > 0 ? C.error : C.textMuted} />}
            highlight={errorCount > 0}
          />
          <StatDivider />
          <StatItem
            label="Failed req."
            value={failedRequests}
            icon={<IconAlertTriangle size={13} color={failedRequests > 0 ? C.error : C.textMuted} />}
            highlight={failedRequests > 0}
          />
          <StatDivider />
          <StatItem label="Duration" value={formatDuration(manifest.durationMs)} icon={<IconClock size={13} color={C.textSecondary} />} />

          <div style={S.envBadges}>
            <EnvBadge>{manifest.environment.browser}</EnvBadge>
            <EnvBadge>{manifest.environment.os}</EnvBadge>
          </div>
        </div>

        {/* ── Tab bar ─────────────────────────────────────────── */}
        <div style={S.tabBar}>
          <div style={S.tabs}>
            {(['overview', 'console', 'network', 'timeline'] as Tab[]).map((tab) => (
              <button
                key={tab}
                className={`viewer-tab ${activeTab === tab ? 'active' : ''}`}
                style={{ ...S.tab, ...(activeTab === tab ? S.tabActive : {}) }}
                onClick={() => setActiveTab(tab)}
              >
                <TabIcon tab={tab} active={activeTab === tab} />
                <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
                {tab === 'console' && errorCount > 0 && (
                  <span style={S.tabBadge}>{errorCount}</span>
                )}
                {tab === 'network' && failedRequests > 0 && (
                  <span style={S.tabBadge}>{failedRequests}</span>
                )}
              </button>
            ))}
          </div>

          {(activeTab === 'console' || activeTab === 'network') && (
            <div style={S.searchWrap}>
              <IconSearch size={13} color={C.textMuted} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                className="viewer-search"
                style={S.searchInput}
                placeholder={activeTab === 'console' ? 'Filter messages…' : 'Filter URLs…'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* ── Panel ───────────────────────────────────────────── */}
        <main style={S.panel}>
          {activeTab === 'overview' && <OverviewPanel session={session} />}
          {activeTab === 'console' && (
            <ConsolePanel events={consoleEvents} total={manifest.counts.consoleEvents} />
          )}
          {activeTab === 'network' && (
            <NetworkPanel events={networkEvents} total={manifest.counts.networkEvents} />
          )}
          {activeTab === 'timeline' && <TimelinePanel session={session} />}
        </main>

      </div>
    </>
  );
}

// ── Sub-panels ────────────────────────────────────────────────────────────────

function OverviewPanel({ session }: { session: EchoArchiveContents }) {
  const { manifest } = session;
  const env = session.environment as Record<string, unknown>;
  const viewport = env?.viewport as { width: number; height: number } | undefined;

  return (
    <div className="viewer-overview-grid" style={S.overviewGrid}>
      <div style={S.overviewCol}>
        <SectionHeader>Session</SectionHeader>
        <div style={S.tableGroup}>
          <InfoRow label="URL" value={manifest.application.url} mono />
          <InfoRow label="Title" value={manifest.application.title} />
          <InfoRow label="Recorded" value={new Date(manifest.createdAt).toLocaleString()} />
          <InfoRow label="Duration" value={formatDuration(manifest.durationMs)} />
          <InfoRow label="Session ID" value={manifest.sessionId} mono last />
        </div>

        <SectionHeader>Privacy</SectionHeader>
        <div style={S.tableGroup}>
          <InfoRow label="Inputs masked" value={manifest.privacy.inputsMasked ? 'Yes' : 'No'} ok={manifest.privacy.inputsMasked} />
          <InfoRow label="Private elements blocked" value={manifest.privacy.privateElementsBlocked ? 'Yes' : 'No'} ok={manifest.privacy.privateElementsBlocked} />
          <InfoRow label="Sensitive headers redacted" value={manifest.privacy.sensitiveHeadersRedacted ? 'Yes' : 'No'} ok={manifest.privacy.sensitiveHeadersRedacted} last />
        </div>
      </div>

      <div style={S.overviewCol}>
        <SectionHeader>Environment</SectionHeader>
        <div style={S.tableGroup}>
          <InfoRow label="Browser" value={`${manifest.environment.browser} ${manifest.environment.browserVersion}`} />
          <InfoRow label="OS" value={manifest.environment.os} last={!viewport} />
          {viewport && <InfoRow label="Viewport" value={`${viewport.width} × ${viewport.height}`} last />}
        </div>

        <SectionHeader>Format</SectionHeader>
        <div style={S.tableGroup}>
          <InfoRow label="Format version" value={manifest.formatVersion} />
          <InfoRow label="Files in archive" value={String(manifest.files.length)} last />
        </div>
      </div>
    </div>
  );
}

function ConsolePanel({ events, total }: { events: EchoEvent[]; total: number }) {
  if (total === 0) {
    return <EmptyState icon={<IconTerminal size={28} color={C.textMuted} />} message="No console events were captured in this session." />;
  }
  if (events.length === 0) {
    return <EmptyState icon={<IconSearch size={28} color={C.textMuted} />} message="No events match your filter." />;
  }
  return (
    <div style={S.eventList}>
      {events.map((e) => e.type === 'console' ? <ConsoleRow key={e.id} event={e} /> : null)}
    </div>
  );
}

function NetworkPanel({ events, total }: { events: EchoEvent[]; total: number }) {
  if (total === 0) {
    return <EmptyState icon={<IconNetwork size={28} color={C.textMuted} />} message="No network events were captured in this session." />;
  }
  if (events.length === 0) {
    return <EmptyState icon={<IconSearch size={28} color={C.textMuted} />} message="No requests match your filter." />;
  }
  return (
    <div style={S.eventList}>
      {events.map((e) => e.type === 'network' ? <NetworkRow key={e.id} event={e} /> : null)}
    </div>
  );
}

function TimelinePanel({ session }: { session: EchoArchiveContents }) {
  const { manifest } = session;
  return (
    <div style={S.timelinePlaceholder}>
      <div style={S.timelineWell}>
        <img
          src="/logo.png"
          width={44}
          height={44}
          alt="ECHO"
          style={{ borderRadius: 10, opacity: 0.85, animation: 'echoFloat 3s ease-in-out infinite' }}
        />
      </div>
      <div style={S.timelineTitle}>Session Replay</div>
      <div style={S.timelineDesc}>
        This session contains{' '}
        <strong style={{ color: C.brandLight }}>{manifest.counts.rrwebEvents}</strong>{' '}
        DOM events ready for replay. Visual timeline playback is coming in the next phase.
      </div>
      <div style={S.timelineMeta}>
        <Chip icon={<IconZap size={12} color={C.brandLight} />}>{manifest.counts.rrwebEvents} events</Chip>
        <Chip icon={<IconClock size={12} color={C.textSecondary} />}>{formatDuration(manifest.durationMs)}</Chip>
        <Chip icon={<IconCamera size={12} color={C.textSecondary} />}>{manifest.counts.screenshots} screenshots</Chip>
      </div>
    </div>
  );
}

// ── Row components ────────────────────────────────────────────────────────────

function ConsoleRow({ event }: { event: EchoEvent & { type: 'console' } }) {
  const [expanded, setExpanded] = useState(false);
  const levelColor =
    event.level === 'error' ? C.error :
    event.level === 'warn'  ? C.warning : C.textMuted;
  const rowBg =
    event.level === 'error' ? C.errorBg :
    event.level === 'warn'  ? C.warningBg : 'transparent';
  const rowBorder =
    event.level === 'error' ? C.errorBorder :
    event.level === 'warn'  ? 'rgba(255,170,0,0.25)' : 'transparent';

  return (
    <div
      style={{
        ...S.row,
        backgroundColor: rowBg,
        borderLeft: `2px solid ${rowBorder}`,
        cursor: event.stack ? 'pointer' : 'default',
      }}
      onClick={() => event.stack && setExpanded(!expanded)}
      className="viewer-row"
    >
      <span style={S.rowTime}>{formatMs(event.timestamp)}</span>
      <span style={{ ...S.levelBadge, color: levelColor }}>{event.level}</span>
      <span style={S.rowMsg}>{event.message}</span>
      {event.stack && (
        <span style={{ color: C.textMuted, display: 'inline-flex', alignItems: 'center' }}>
          {expanded ? <IconChevronUp size={13} /> : <IconChevronDown size={13} />}
        </span>
      )}
      {expanded && event.stack && (
        <div style={S.stack}>{event.stack}</div>
      )}
    </div>
  );
}

function NetworkRow({ event }: { event: EchoEvent & { type: 'network' } }) {
  const [expanded, setExpanded] = useState(false);
  const statusColor =
    !event.status         ? C.textMuted :
    event.status < 300    ? C.success :
    event.status < 400    ? C.warning :
    C.error;

  return (
    <div
      style={{ ...S.row, cursor: 'pointer' }}
      onClick={() => setExpanded(!expanded)}
      className="viewer-row"
    >
      <span style={S.rowTime}>{formatMs(event.timestamp)}</span>
      <span style={{ ...S.methodBadge, color: methodColor(event.method) }}>{event.method}</span>
      <span style={{ ...S.statusBadge, color: statusColor }}>{event.status ?? '—'}</span>
      <span style={{ ...S.rowUrl, color: event.failed ? '#FF8080' : C.textSecondary }} title={event.url}>
        {truncate(event.url, 80)}
      </span>
      {event.durationMs != null && (
        <span style={S.duration}>{event.durationMs}ms</span>
      )}
      {expanded && (
        <div style={S.expandedUrl}>
          <span style={{ color: C.textMuted, fontSize: 10, marginRight: 8, flexShrink: 0 }}>URL</span>
          <span style={{ fontFamily: 'monospace', fontSize: 11, color: C.textSecondary, wordBreak: 'break-all' }}>
            {event.url}
          </span>
        </div>
      )}
    </div>
  );
}

// ── Small components ──────────────────────────────────────────────────────────

function StatItem({ label, value, icon, highlight = false }: {
  label: string; value: string | number; icon: React.ReactNode; highlight?: boolean;
}) {
  return (
    <div style={S.statItem}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {icon}
        <span style={{ ...S.statValue, color: highlight ? C.error : C.textPrimary }}>{value}</span>
      </div>
      <span style={S.statLabel}>{label}</span>
    </div>
  );
}

function StatDivider() {
  return <div style={{ width: 1, height: 24, backgroundColor: C.border, flexShrink: 0 }} />;
}

function EnvBadge({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      fontSize: 11, padding: '3px 10px',
      backgroundColor: C.deep,
      border: `1px solid ${C.border}`,
      borderRadius: 99, color: C.textSecondary,
    }}>
      {children}
    </span>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return <div style={S.sectionHeader}>{children}</div>;
}

function InfoRow({ label, value, mono = false, ok, last = false }: {
  label: string; value: string; mono?: boolean; ok?: boolean; last?: boolean;
}) {
  return (
    <div
      style={{
        ...S.infoRow,
        borderBottom: last ? 'none' : `1px solid ${C.border}`,
      }}
      className="viewer-row"
    >
      <span style={S.infoLabel}>{label}</span>
      <span style={{
        ...S.infoValue,
        ...(mono ? S.mono : {}),
        ...(ok === true  ? { color: C.success, display: 'inline-flex', alignItems: 'center', gap: 5 } : {}),
        ...(ok === false ? { color: C.error, display: 'inline-flex', alignItems: 'center', gap: 5 } : {}),
      }}>
        {ok === true && <IconCheck size={13} color={C.success} />}
        {ok === false && <IconClose size={13} color={C.error} />}
        {value}
      </span>
    </div>
  );
}

function EmptyState({ icon, message }: { icon: React.ReactNode; message: string }) {
  return (
    <div style={S.emptyState}>
      <div style={S.emptyIconWrap}>{icon}</div>
      <span style={{ color: C.textSecondary, fontSize: 13 }}>{message}</span>
    </div>
  );
}

function Chip({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '5px 12px',
      backgroundColor: C.deep,
      border: `1px solid ${C.border}`,
      borderRadius: 99, fontSize: 12, color: C.textSecondary,
    }}>
      {icon}
      {children}
    </span>
  );
}

function TabIcon({ tab, active }: { tab: Tab; active: boolean }) {
  const color = active ? C.brandLight : C.textMuted;
  switch (tab) {
    case 'overview': return <IconLayers size={13} color={color} />;
    case 'console':  return <IconTerminal size={13} color={color} />;
    case 'network':  return <IconNetwork size={13} color={color} />;
    case 'timeline': return <IconReplay size={13} color={color} />;
  }
}

// ── Utilities ─────────────────────────────────────────────────────────────────

function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
}

function formatMs(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${String(Math.floor((ms % 1000) / 10)).padStart(2, '0')}`;
}

function truncate(str: string, n: number) {
  return str.length > n ? str.slice(0, n) + '…' : str;
}

function methodColor(method: string): string {
  const map: Record<string, string> = {
    GET: C.success, POST: C.brandLight, PUT: C.warning,
    DELETE: C.error, PATCH: C.info,
  };
  return map[method] ?? C.textMuted;
}

// ── Styles ────────────────────────────────────────────────────────────────────

const S: Record<string, React.CSSProperties> = {
  root: {
    display: 'flex', flexDirection: 'column', height: '100vh',
    backgroundColor: C.bg, color: C.textPrimary,
    fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
    fontSize: 13, overflow: 'hidden',
  },

  // Top bar
  topBar: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 24px',
    backgroundColor: C.deep,
    borderBottom: `1px solid ${C.border}`,
    flexShrink: 0,
  },
  topLeft: { display: 'flex', alignItems: 'center', gap: 12 },
  sessionInfo: { display: 'flex', flexDirection: 'column', gap: 2 },
  sessionTitle: { fontWeight: 600, fontSize: 14, color: C.textPrimary },
  sessionMeta: { fontSize: 11, color: C.textMuted },
  topRight: { display: 'flex', alignItems: 'center', gap: 10 },
  urlBadge: {
    fontSize: 11, color: C.textSecondary, textDecoration: 'none',
    padding: '5px 10px', backgroundColor: C.bg, borderRadius: 8,
    border: `1px solid ${C.border}`,
    maxWidth: 320, whiteSpace: 'nowrap',
    display: 'inline-flex', alignItems: 'center', gap: 6,
    transition: 'border-color 150ms, color 150ms',
  },
  closeBtn: {
    width: 30, height: 30,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.bg, color: C.textSecondary,
    border: `1px solid ${C.border}`, borderRadius: 8, cursor: 'pointer',
    transition: 'background-color 150ms, border-color 150ms',
    outline: 'none',
  },

  // Stats strip
  statsBar: {
    display: 'flex', alignItems: 'center', gap: 18,
    padding: '10px 24px',
    backgroundColor: C.bg,
    borderBottom: `1px solid ${C.border}`,
    flexShrink: 0, overflowX: 'auto',
  },
  statItem: {
    display: 'flex', flexDirection: 'column', gap: 2, minWidth: 56,
  },
  statValue: {
    fontSize: 15, fontWeight: 700,
    fontVariantNumeric: 'tabular-nums',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  statLabel: { fontSize: 10, color: C.textMuted, textTransform: 'uppercase', letterSpacing: '0.07em' },
  envBadges: { display: 'flex', gap: 6, marginLeft: 'auto', flexShrink: 0 },

  // Tab bar
  tabBar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: C.bg,
    borderBottom: `1px solid ${C.border}`,
    flexShrink: 0, padding: '0 24px',
  },
  tabs: { display: 'flex', gap: 4 },
  tab: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '11px 14px', background: 'none', border: 'none',
    borderBottom: '2px solid transparent',
    color: C.textMuted, cursor: 'pointer', fontSize: 12, fontWeight: 500,
    whiteSpace: 'nowrap',
    fontFamily: "'DM Sans', system-ui, sans-serif",
    transition: 'color 150ms, border-color 150ms',
    outline: 'none',
  },
  tabActive: { color: C.textPrimary, borderBottomColor: C.brand },
  tabBadge: {
    fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 99,
    backgroundColor: C.errorBg, color: C.error,
  },
  searchWrap: { position: 'relative', padding: '6px 0' },
  searchInput: {
    padding: '6px 12px 6px 30px',
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`, borderRadius: 8,
    color: C.textPrimary, fontSize: 12, outline: 'none',
    width: 220,
    fontFamily: "'DM Sans', system-ui, sans-serif",
    transition: 'border-color 150ms',
  },

  // Panel
  panel: { flex: 1, overflow: 'auto', padding: '20px 24px' },

  // Overview
  overviewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 24,
    width: '100%',
    alignItems: 'start',
  },
  overviewCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    minWidth: 0,
  },
  sectionHeader: {
    fontSize: 10, fontWeight: 700, color: C.textMuted,
    textTransform: 'uppercase', letterSpacing: '0.1em',
    padding: '10px 0 4px',
    fontFamily: "'DM Sans', system-ui, sans-serif",
  },
  tableGroup: {
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    borderRadius: 10,
    overflow: 'hidden',
  },
  infoRow: {
    display: 'flex', alignItems: 'baseline', gap: 16,
    padding: '10px 14px',
    transition: 'background-color 120ms',
  },
  infoLabel: { width: 220, flexShrink: 0, color: C.textSecondary, fontSize: 12 },
  infoValue: { flex: 1, fontSize: 12, color: C.textValue, wordBreak: 'break-all' },
  mono: { fontFamily: "'JetBrains Mono', Consolas, monospace", fontSize: 11 },

  // Event list
  eventList: {
    display: 'flex', flexDirection: 'column',
    border: `1px solid ${C.border}`,
    borderRadius: 10,
    backgroundColor: C.deep,
    overflow: 'hidden',
  },
  row: {
    display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 10,
    padding: '8px 14px', fontSize: 12,
    borderBottom: `1px solid ${C.border}`,
    transition: 'background-color 120ms',
  },
  rowTime: {
    color: C.textMuted, fontFamily: 'monospace', flexShrink: 0,
    width: 72, fontSize: 11,
  },
  levelBadge: {
    fontWeight: 700, fontSize: 10, flexShrink: 0,
    width: 40, textTransform: 'uppercase', letterSpacing: '0.05em',
  },
  rowMsg: { color: C.textSecondary, flex: 1, wordBreak: 'break-word', minWidth: 0 },
  stack: {
    width: '100%', marginTop: 6,
    padding: '8px 12px', backgroundColor: C.bg,
    border: `1px solid ${C.border}`,
    borderRadius: 6, fontFamily: 'monospace', fontSize: 11,
    color: C.textMuted, whiteSpace: 'pre-wrap', wordBreak: 'break-all',
  },
  methodBadge: {
    fontWeight: 700, fontSize: 10, flexShrink: 0,
    width: 44, letterSpacing: '0.03em',
  },
  statusBadge: { flexShrink: 0, width: 32, fontFamily: 'monospace', fontSize: 11, fontWeight: 600 },
  rowUrl: { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 },
  expandedUrl: {
    width: '100%', marginTop: 6, display: 'flex', gap: 8,
    padding: '7px 10px', backgroundColor: C.bg,
    border: `1px solid ${C.border}`,
    borderRadius: 6,
  },
  duration: { color: C.textMuted, fontSize: 11, flexShrink: 0 },

  // Empty state
  emptyState: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: 12, padding: '64px 20px', color: C.textMuted,
  },
  emptyIconWrap: {
    width: 56, height: 56, borderRadius: 14,
    backgroundColor: C.deep, border: `1px solid ${C.border}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },

  // Timeline placeholder
  timelinePlaceholder: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: 16, padding: '64px 20px',
  },
  timelineWell: {
    width: 80, height: 80, borderRadius: 20,
    backgroundColor: C.deep,
    border: `1px solid ${C.border}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  timelineTitle: {
    fontSize: 20, fontWeight: 700, color: C.textPrimary,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  },
  timelineDesc: {
    fontSize: 13, color: C.textSecondary,
    textAlign: 'center', lineHeight: 1.65, maxWidth: 420,
  },
  timelineMeta: { display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
};

const viewerStyles = `
  * { box-sizing: border-box; }
  body { font-family: 'DM Sans', system-ui, sans-serif; }

  .viewer-tab:hover { color: #F0EBE3 !important; }
  .viewer-tab.active:hover { color: #FF6B35 !important; }
  .viewer-tab:focus-visible { outline: 2px solid #FF4500; outline-offset: -2px; border-radius: 6px; }
  .viewer-close:hover { background-color: #242830 !important; border-color: rgba(255,255,255,0.14) !important; }
  .viewer-url:hover { border-color: rgba(255,255,255,0.16) !important; color: #F0EBE3 !important; }
  .viewer-close:focus-visible, .viewer-url:focus-visible { outline: 2px solid #FF4500 !important; outline-offset: 3px; }

  .viewer-row:hover { background-color: rgba(255,255,255,0.03) !important; }

  .viewer-search:focus { border-color: rgba(255,69,0,0.5) !important; }
  .viewer-search::placeholder { color: #5C6370; }

  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: #181B1F; }
  ::-webkit-scrollbar-thumb { background: #32363F; border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: #3E4350; }

  @media (max-width: 860px) {
    .viewer-overview-grid { grid-template-columns: 1fr !important; gap: 12px !important; }
  }

  @keyframes echoFloat {
    0%, 100% { transform: translateY(0); }
    50%       { transform: translateY(-6px); }
  }
`;
