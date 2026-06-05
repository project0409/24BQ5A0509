export type Severity = "INFO" | "WARNING" | "ERROR" | "DEBUG" | "CRITICAL";

export interface Metadata {
  source?: string;
  user?: string;
  traceId?: string;
  [key: string]: any;
}

const ANSI = {
  reset: "\x1b[0m",
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  gray: "\x1b[90m",
  green: "\x1b[32m",
};

const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJzcmF2YW5rYW1wYTlAZ21haWwuY29tIiwiZXhwIjoxNzgwNjQyOTA0LCJpYXQiOjE3ODA2NDIwMDQsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiIwNjYxNDI4Yy0xMzI3LTQzMDktYTAzNi1lYTU4YTdkMGI1N2MiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJzcmF2YW4ga3Jpc2huYSIsInN1YiI6IjkyZTE1MTdmLTIwNTctNGM0OS05ZDU0LWM1YTFiZGY1YTJkYiJ9LCJlbWFpbCI6InNyYXZhbmthbXBhOUBnbWFpbC5jb20iLCJuYW1lIjoic3JhdmFuIGtyaXNobmEiLCJyb2xsTm8iOiIyNGJxNWEwNTA5IiwiYWNjZXNzQ29kZSI6IlFRZEVZeSIsImNsaWVudElEIjoiOTJlMTUxN2YtMjA1Ny00YzQ5LTlkNTQtYzVhMWJkZjVhMmRiIiwiY2xpZW50U2VjcmV0IjoiVlZ5dHFkRVl5bmdxZ1NaYiJ9.7yEcjCXDIP8Y-HNgD8h8FkJKt2iAhzyyXbFok1YotOI";

const runningInBrowser = (): boolean =>
  typeof window !== "undefined" && typeof document !== "undefined";

function displayLog(
  severity: Severity,
  text: string,
  metadata?: Metadata
): void {
  const time = new Date().toISOString();

  const extra =
    metadata && Object.keys(metadata).length
      ? ` | ${JSON.stringify(metadata)}`
      : "";

  if (runningInBrowser()) {
    const styles: Record<Severity, string> = {
      INFO: "color:#03A9F4;font-weight:bold",
      WARNING: "color:#FF9800;font-weight:bold",
      ERROR: "color:#F44336;font-weight:bold",
      DEBUG: "color:#9E9E9E;font-style:italic",
      CRITICAL: "color:white;background:red;font-weight:bold",
    };

    console.log(
      `%c${time} %c[${severity}] %c${text}${extra}`,
      "color:#4CAF50",
      styles[severity],
      "color:inherit"
    );
  } else {
    const colorMap: Record<Severity, string> = {
      INFO: ANSI.cyan,
      WARNING: ANSI.yellow,
      ERROR: ANSI.red,
      DEBUG: ANSI.gray,
      CRITICAL: ANSI.red,
    };

    console.log(
      `${ANSI.green}${time}${ANSI.reset} ${colorMap[severity]}[${severity}]${ANSI.reset} ${text}${extra}`
    );
  }
}

async function sendLog(
  environment: string,
  severity: string,
  category: string,
  text: string
): Promise<any> {
  const envs = ["frontend", "backend"];
  const severities = ["debug", "info", "warn", "error", "fatal"];

  const categories = [
    "api",
    "component",
    "hook",
    "page",
    "state",
    "style",
    "auth",
    "config",
    "middleware",
    "utils",
  ];

  if (!envs.includes(environment.toLowerCase())) return null;
  if (!severities.includes(severity.toLowerCase())) return null;
  if (!categories.includes(category.toLowerCase())) return null;

  displayLog(
    severity.toUpperCase() as Severity,
    `[${category}] ${text}`
  );

  try {
    const result = await fetch("/api-gateway/evaluation-service/logs", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AUTH_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        stack: environment.toLowerCase(),
        level: severity.toLowerCase(),
        packageField: category.toLowerCase(),
        message: text,
      }),
    });

    return result.json();
  } catch {
    return null;
  }
}

export const appLogger = {
  info(msg: string, meta?: Metadata) {
    displayLog("INFO", msg, meta);
    sendLog("frontend", "info", "utils", msg);
  },

  warning(msg: string, meta?: Metadata) {
    displayLog("WARNING", msg, meta);
    sendLog("frontend", "warn", "utils", msg);
  },

  error(msg: string, meta?: Metadata) {
    displayLog("ERROR", msg, meta);
    sendLog("frontend", "error", "utils", msg);
  },

  debug(msg: string, meta?: Metadata) {
    displayLog("DEBUG", msg, meta);
    sendLog("frontend", "debug", "utils", msg);
  },

  critical(msg: string, meta?: Metadata) {
    displayLog("CRITICAL", msg, meta);
    sendLog("frontend", "fatal", "utils", msg);
  },
};