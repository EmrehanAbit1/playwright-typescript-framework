import winston from "winston";
import fs from "fs";
import path from "path";

export type LogLevel = "debug" | "info" | "warn" | "error";
const LOG_DIR = path.resolve(process.cwd(), "reports", "logs");
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

const customFormat = winston.format.printf(({ level, message, timestamp, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` | ${JSON.stringify(meta)}` : "";
  return `${String(timestamp)} [${level.toUpperCase()}] ${String(message)}${metaStr}`;
});

const logger = winston.createLogger({
  level: (process.env["LOG_LEVEL"] as LogLevel) || "info",
  format: winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss.SSS" }),
    customFormat
  ),
  transports: [
    // Console – colourised
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({ format: "HH:mm:ss.SSS" }),
        customFormat
      )
    }),
    // File – all levels
    new winston.transports.File({
      filename: path.join(LOG_DIR, "test-run.log"),
      maxsize: 5_242_880, // 5 MB
      maxFiles: 5
    }),
    // File – errors only
    new winston.transports.File({
      filename: path.join(LOG_DIR, "errors.log"),
      level: "error",
      maxsize: 5_242_880,
      maxFiles: 3
    })
  ]
});

/** Convenience wrappers so callers don't depend on winston directly. */
export const log = {
  info: (message: string, meta?: Record<string, unknown>) => logger.info(message, meta),
  warn: (message: string, meta?: Record<string, unknown>) => logger.warn(message, meta),
  error: (message: string, meta?: Record<string, unknown>) => logger.error(message, meta),
  debug: (message: string, meta?: Record<string, unknown>) => logger.debug(message, meta),

  /** Log a step inside a test for readability. */
  step: (stepNumber: number, description: string) => {
    logger.info(`  ▸ Step ${stepNumber}: ${description}`);
  },

  /** Visual separator between test cases in the log file. */
  testStart: (testName: string) => {
    logger.info(`${"═".repeat(100)}`);
    logger.info(`TEST START: ${testName}`);
    logger.info(`${"═".repeat(100)}`);
  },

  testEnd: (testName: string, status: "passed" | "failed" | "skipped") => {
    const icon = status === "passed" ? "✅" : status === "failed" ? "❌" : "⏭️";
    logger.info(`${"─".repeat(100)}`);
    logger.info(`${icon} TEST ${status.toUpperCase()}: ${testName}`);
    logger.info(`${"─".repeat(100)}`);
  }
};

export default log;
