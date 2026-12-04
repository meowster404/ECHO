type ConsoleLevel = 'error' | 'warn' | 'info' | 'log';

interface ConsoleCaptureOptions {
  level: 'error' | 'warn' | 'info' | 'log';
  onEvent: (raw: {
    level: ConsoleLevel;
    message: string;
    stack?: string;
    absoluteMs: number;
  }) => Promise<void>;
}

// Which levels are captured at each threshold
const LEVEL_INCLUDES: Record<ConsoleLevel, ConsoleLevel[]> = {
  error: ['error'],
  warn: ['error', 'warn'],
  info: ['error', 'warn', 'info'],
  log: ['error', 'warn', 'info', 'log'],
};

/**
 * ConsoleCapture intercepts console methods and unhandled errors/rejections.
 * Preserves original console behavior — interception is transparent.
 */
export class ConsoleCapture {
  private originals: Partial<Record<ConsoleLevel, typeof console.log>> = {};
  private origOnError: typeof window.onerror | null = null;
  private origOnUnhandledRejection: typeof window.onunhandledrejection | null = null;
  private activeLevels: Set<ConsoleLevel>;

  constructor(private readonly opts: ConsoleCaptureOptions) {
    this.activeLevels = new Set(LEVEL_INCLUDES[opts.level]);
  }

  start(): void {
    const levels: ConsoleLevel[] = ['error', 'warn', 'info', 'log'];

    for (const level of levels) {
      if (!this.activeLevels.has(level)) continue;

      const original = console[level].bind(console);
      this.originals[level] = original;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      console[level] = (...args: any[]) => {
        original(...args);
        void this.captureConsoleCall(level, args);
      };
    }

    // Unhandled exceptions
    this.origOnError = window.onerror;
    window.onerror = (message, _source, _lineno, _colno, error) => {
      void this.opts.onEvent({
        level: 'error',
        message: String(message),
        stack: error?.stack,
        absoluteMs: Date.now(),
      });
      return this.origOnError
        ? (this.origOnError as typeof window.onerror)?.(message, _source, _lineno, _colno, error) ?? false
        : false;
    };

    // Unhandled promise rejections
    this.origOnUnhandledRejection = window.onunhandledrejection;
    window.onunhandledrejection = (event) => {
      const reason = event.reason;
      void this.opts.onEvent({
        level: 'error',
        message: reason instanceof Error ? reason.message : String(reason),
        stack: reason instanceof Error ? reason.stack : undefined,
        absoluteMs: Date.now(),
      });
      this.origOnUnhandledRejection?.call(window, event);
    };
  }

  stop(): void {
    for (const [level, original] of Object.entries(this.originals) as [ConsoleLevel, typeof console.log][]) {
      if (original) {
        console[level] = original;
      }
    }
    this.originals = {};

    if (this.origOnError !== null) window.onerror = this.origOnError;
    if (this.origOnUnhandledRejection !== null) window.onunhandledrejection = this.origOnUnhandledRejection;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async captureConsoleCall(level: ConsoleLevel, args: any[]): Promise<void> {
    const message = args
      .map((a) => {
        if (typeof a === 'string') return a;
        try {
          return JSON.stringify(a);
        } catch {
          return String(a);
        }
      })
      .join(' ');

    await this.opts.onEvent({ level, message, absoluteMs: Date.now() });
  }
}
