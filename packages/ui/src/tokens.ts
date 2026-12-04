/**
 * ECHO Design Tokens — Dark Neumorphic System
 *
 * Base surface: #1E2025 (warm charcoal — not pure black, gives shadows room to breathe)
 * Logo palette: #1A1A1A bg, #F0EBE3 cream letterform, #FF4500→#FF2A00 orange-red arc
 *
 * Neumorphic shadows on dark backgrounds use:
 *   - Light shadow (top-left): white at very low alpha (0.07) — simulates bounce light
 *   - Dark shadow (bottom-right): black at high alpha (0.45) — simulates depth/gravity
 */

export const colors = {
  // ── Surfaces ───────────────────────────────────────────────────────────────
  bg: '#1E2025',          // Base surface — everything is molded from this
  bgSurface: '#242830',   // Raised cards, elevated panels
  bgDeep: '#181B1F',      // Inset wells, inputs — sits below surface
  bgHover: '#2C3038',     // Subtle hover state on surfaces
  bgActive: '#32363F',    // Pressed state

  // ── Borders ────────────────────────────────────────────────────────────────
  border: 'transparent',           // Neumorphism never uses borders — shadows define edges
  borderSubtle: 'rgba(255,255,255,0.05)',
  borderFocus: '#FF4500',

  // ── Brand — logo arc gradient ──────────────────────────────────────────────
  brand: '#FF4500',
  brandMid: '#FF5520',
  brandLight: '#FF6B35',
  brandGlow: 'rgba(255, 69, 0, 0.18)',
  brandGlowStrong: 'rgba(255, 69, 0, 0.30)',

  // ── Text — derived from logo cream ────────────────────────────────────────
  textPrimary: '#F0EBE3',   // Logo cream — 11:1 contrast on #1E2025 (WCAG AAA)
  textSecondary: '#9A9FA8', // 4.8:1 contrast — WCAG AA
  textMuted: '#5C6370',     // Decorative only — section headers, timestamps
  textInverse: '#1E2025',

  // ── Semantic ───────────────────────────────────────────────────────────────
  error: '#FF4D4D',
  errorBg: 'rgba(255, 77, 77, 0.12)',
  errorBorder: 'rgba(255, 77, 77, 0.25)',
  warning: '#FFAA00',
  warningBg: 'rgba(255, 170, 0, 0.10)',
  success: '#34D399',
  successBg: 'rgba(52, 211, 153, 0.10)',
  info: '#60A5FA',
  infoBg: 'rgba(96, 165, 250, 0.10)',

  // ── Network status ─────────────────────────────────────────────────────────
  statusOk: '#34D399',
  statusError: '#FF4D4D',
  statusRedirect: '#FFAA00',

  // ── Recording states ───────────────────────────────────────────────────────
  recordingRed: '#FF3B3B',
  recordingPulse: 'rgba(255, 59, 59, 0.40)',
} as const;

// ── Gradients ──────────────────────────────────────────────────────────────────
export const gradients = {
  brand: 'linear-gradient(135deg, #FF4500 0%, #FF6B35 100%)',
  brandReverse: 'linear-gradient(135deg, #FF6B35 0%, #FF4500 100%)',
  brandSubtle: 'linear-gradient(135deg, rgba(255,69,0,0.18) 0%, rgba(255,107,53,0.08) 100%)',
  brandText: 'linear-gradient(135deg, #FF4500 0%, #FF7A50 100%)',
  cream: 'linear-gradient(135deg, #F0EBE3 20%, #D4CFC7 100%)',
  surface: 'linear-gradient(180deg, #2A2E37 0%, #242830 100%)',
} as const;

// ── Radius ─────────────────────────────────────────────────────────────────────
export const radius = {
  sm: '6px',
  md: '10px',
  lg: '14px',    // Buttons, inputs, inner elements
  xl: '20px',    // Cards, containers
  '2xl': '28px', // Large feature cards
  full: '9999px',
} as const;

// ── Shadows (Dark Neumorphic) ──────────────────────────────────────────────────
// Light source: top-left. Dark shadow: bottom-right.
// NEVER use solid hex shadows — rgba gives the blending that makes neumorphism work.
export const shadow = {
  // Standard raised card / button resting state
  extruded: '8px 8px 16px rgba(0,0,0,0.45), -4px -4px 12px rgba(255,255,255,0.07)',
  // Lifted — hover state
  extrudedHover: '12px 12px 24px rgba(0,0,0,0.55), -6px -6px 16px rgba(255,255,255,0.09)',
  // Small elements — chips, stat cards
  extrudedSm: '4px 4px 10px rgba(0,0,0,0.40), -3px -3px 8px rgba(255,255,255,0.06)',
  // Inset — inputs at rest, shallow wells
  inset: 'inset 5px 5px 10px rgba(0,0,0,0.45), inset -3px -3px 7px rgba(255,255,255,0.05)',
  // Inset deep — active input focus, timer well, drop zone interior
  insetDeep: 'inset 10px 10px 20px rgba(0,0,0,0.55), inset -4px -4px 12px rgba(255,255,255,0.06)',
  // Inset small — subtle tracks, pills
  insetSm: 'inset 3px 3px 6px rgba(0,0,0,0.40), inset -2px -2px 5px rgba(255,255,255,0.04)',
  // Brand glow — primary CTA buttons
  brand: '0 0 20px rgba(255,69,0,0.35), 0 4px 16px rgba(0,0,0,0.4)',
  brandStrong: '0 0 32px rgba(255,69,0,0.50), 0 6px 20px rgba(0,0,0,0.5)',
  // Utility
  sm: '0 2px 6px rgba(0,0,0,0.4)',
  md: '0 4px 14px rgba(0,0,0,0.5)',
  lg: '0 8px 28px rgba(0,0,0,0.6)',
} as const;

// ── Typography ─────────────────────────────────────────────────────────────────
export const font = {
  display: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  sans: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
  size: {
    xs: '11px',
    sm: '12px',
    base: '13px',
    md: '14px',
    lg: '16px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '32px',
    '4xl': '48px',
  },
  weight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    black: 800,
  },
} as const;

// ── Spacing ────────────────────────────────────────────────────────────────────
export const spacing = {
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
} as const;

// ── Animation ──────────────────────────────────────────────────────────────────
export const transition = {
  fast: 'all 150ms ease-out',
  base: 'all 200ms ease-out',
  slow: 'all 300ms ease-out',
  shadow: 'box-shadow 200ms ease-out, transform 200ms ease-out',
} as const;

// ── Google Fonts URL ───────────────────────────────────────────────────────────
export const googleFontsUrl =
  'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=DM+Sans:wght@400;500;700&display=swap';
