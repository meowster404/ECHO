import { useRef, useState } from 'react';
import { IconFileArchive, IconFolderOpen, IconUpload } from '@echo/ui';

const C = {
  bg: '#1E2025',
  surface: '#242830',
  deep: '#181B1F',
  border: 'rgba(255,255,255,0.08)',
  brand: '#FF4500',
  brandLight: '#FF6B35',
  textPrimary: '#F0EBE3',
  textSecondary: '#9A9FA8',
  textMuted: '#5C6370',
};

interface DropZoneProps {
  onFile: (file: File) => void;
  loading: boolean;
}

export function DropZone({ onFile, loading }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  }

  return (
    <>
      <style>{`
        @keyframes echoSpin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .echo-dropzone:hover:not([data-loading]) {
          border-color: rgba(255, 69, 0, 0.45) !important;
          background-color: #1A1D22 !important;
        }
        .echo-dropzone:focus-visible {
          outline: 2px solid #FF4500;
          outline-offset: 3px;
        }
      `}</style>
      <div
        className="echo-dropzone"
        data-loading={loading ? '' : undefined}
        style={{
          ...S.zone,
          ...(dragging ? S.zoneDragging : {}),
          ...(loading ? S.zoneLoading : {}),
        }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !loading && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click(); }}
        aria-label="Drop .echo file here or click to browse"
      >
        <input ref={inputRef} type="file" accept=".echo" style={{ display: 'none' }} onChange={handleChange} />

        {loading ? (
          <div style={S.stateWrap}>
            <div style={S.spinner} />
            <span style={S.title}>Processing session…</span>
            <span style={S.subtitle}>Validating archive and parsing events</span>
          </div>
        ) : dragging ? (
          <div style={S.stateWrap}>
            <div style={{ ...S.iconBadge, borderColor: 'rgba(255,69,0,0.4)', backgroundColor: 'rgba(255,69,0,0.12)' }}>
              <IconFolderOpen size={24} color={C.brandLight} />
            </div>
            <span style={{ ...S.title, color: C.brandLight }}>Release to open session</span>
            <span style={S.subtitle}>Archive will be parsed locally</span>
          </div>
        ) : (
          <div style={S.stateWrap}>
            <div style={S.iconBadge}>
              <IconFileArchive size={24} color={C.brandLight} />
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={S.title}>Drop a <code style={S.extCode}>.echo</code> file here</div>
              <div style={S.subtitle}>or click to browse from your computer</div>
            </div>
            <div style={S.browsePill}>
              <IconUpload size={13} color={C.textPrimary} />
              <span>Select .echo archive</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

const S: Record<string, React.CSSProperties> = {
  zone: {
    borderRadius: 16,
    padding: '44px 28px',
    cursor: 'pointer',
    backgroundColor: C.deep,
    border: `1.5px dashed rgba(255,255,255,0.14)`,
    transition: 'border-color 180ms ease-out, background-color 180ms ease-out',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 270,
    width: '100%',
  },
  zoneDragging: {
    borderColor: C.brand,
    backgroundColor: 'rgba(255,69,0,0.06)',
  },
  zoneLoading: { cursor: 'wait', opacity: 0.85 },

  stateWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: C.surface,
    border: `1px solid ${C.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: 600,
    color: C.textPrimary,
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  extCode: {
    fontFamily: "'JetBrains Mono', Consolas, monospace",
    fontSize: 14,
    color: C.brandLight,
    backgroundColor: 'rgba(255,69,0,0.10)',
    padding: '1px 6px',
    borderRadius: 5,
  },
  subtitle: {
    fontSize: 12,
    color: C.textSecondary,
    marginTop: 4,
  },
  browsePill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 7,
    padding: '8px 16px',
    borderRadius: 10,
    backgroundColor: C.surface,
    border: `1px solid ${C.border}`,
    color: C.textPrimary,
    fontSize: 12,
    fontWeight: 600,
  },
  spinner: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    border: '2.5px solid rgba(255,255,255,0.08)',
    borderTopColor: C.brand,
    animation: 'echoSpin 0.8s linear infinite',
  },
};
