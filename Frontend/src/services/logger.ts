// Logger Service - Client-side logging với error tracking

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: number;
  context?: Record<string, unknown>;
  error?: Error;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 1000;
  private enableConsole = true;
  private enableRemote = false;
  private remoteEndpoint = '';

  constructor() {
    // Setup global error handler
    if (typeof window !== 'undefined') {
      window.onerror = (message, source, lineno, colno, error) => {
        this.error('Global error', {
          message: String(message),
          source,
          lineno,
          colno,
          error,
        });
        return false;
      };

      window.onunhandledrejection = (event) => {
        this.error('Unhandled promise rejection', {
          reason: event.reason,
          error: event.reason instanceof Error ? event.reason : undefined,
        });
      };
    }
  }

  private log(level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error): void {
    const entry: LogEntry = {
      level,
      message,
      timestamp: Date.now(),
      context,
      error,
    };

    // Add to logs array
    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Console output
    if (this.enableConsole) {
      const logMethod = console[level] || console.log;
      if (error) {
        logMethod(`[${level.toUpperCase()}] ${message}`, context, error);
      } else {
        logMethod(`[${level.toUpperCase()}] ${message}`, context);
      }
    }

    // Remote logging
    if (this.enableRemote && level === LogLevel.ERROR) {
      this.sendToRemote(entry);
    }
  }

  debug(message: string, context?: Record<string, unknown>): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  info(message: string, context?: Record<string, unknown>): void {
    this.log(LogLevel.INFO, message, context);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    this.log(LogLevel.WARN, message, context);
  }

  error(message: string, context?: Record<string, unknown>, error?: Error): void {
    this.log(LogLevel.ERROR, message, context, error);
  }

  private async sendToRemote(entry: LogEntry): Promise<void> {
    if (!this.remoteEndpoint) return;

    try {
      await fetch(this.remoteEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...entry,
          userAgent: navigator.userAgent,
          url: window.location.href,
        }),
      });
    } catch (error) {
      // Silently fail - don't log logging errors
      console.error('Failed to send log to remote:', error);
    }
  }

  getLogs(level?: LogLevel): LogEntry[] {
    if (level) {
      return this.logs.filter((log) => log.level === level);
    }
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
  }

  setRemoteEndpoint(endpoint: string): void {
    this.remoteEndpoint = endpoint;
    this.enableRemote = true;
  }

  disableRemote(): void {
    this.enableRemote = false;
  }
}

export const logger = new Logger();

