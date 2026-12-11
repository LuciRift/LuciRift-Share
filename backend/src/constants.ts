import { LogLevel } from "@nestjs/common";

export const CONFIG_FILE = process.env.CONFIG_FILE || "../config.yaml";

export const DATA_DIRECTORY = process.env.DATA_DIRECTORY || "./data";
export const SHARE_DIRECTORY = `${DATA_DIRECTORY}/uploads/shares`;
export const DATABASE_URL =
  process.env.DATABASE_URL ||
  "file:../data/lucirift-share.db?connection_limit=1";
export const CLAMAV_HOST =
  process.env.CLAMAV_HOST ||
  (process.env.NODE_ENV == "docker" ? "clamav" : "127.0.0.1");
export const CLAMAV_PORT = parseInt(process.env.CLAMAV_PORT) || 3310;

/**
 * How far to trust `X-Forwarded-For` when deriving `req.ip`.
 *
 * `req.ip` drives the rate limiter and the sign-in audit log, so trusting the
 * header unconditionally - which this app used to do - let any client spoof
 * its own address and walk straight past both.
 *
 * Caddy is bundled in the image and reaches the backend over the loopback
 * interface, so "loopback" is the correct default: it credits the hop Caddy
 * added while ignoring anything a remote client sent. A direct client is not
 * on loopback, so its real address is used.
 *
 * Set `TRUST_PROXY=true` when another reverse proxy sits in front of the
 * container, which widens this to the private address ranges. Operators who
 * need something exact can set a comma-separated list of addresses or CIDRs
 * (e.g. `TRUST_PROXY=10.0.0.0/8`) or a hop count (`TRUST_PROXY=2`), both of
 * which are passed through to Express verbatim.
 */
function resolveTrustProxy(): boolean | number | string {
  const raw = (process.env.TRUST_PROXY || "").trim();

  if (raw === "" || raw.toLowerCase() === "false") return "loopback";
  if (raw.toLowerCase() === "true") {
    return "loopback, linklocal, uniquelocal";
  }

  const hops = Number(raw);
  if (Number.isInteger(hops) && hops >= 0) return hops;

  return raw;
}

export const TRUST_PROXY = resolveTrustProxy();

export const LOG_LEVEL_AVAILABLE: LogLevel[] = ['verbose', 'debug', 'log', 'warn', 'error', 'fatal'];
export const LOG_LEVEL_DEFAULT: LogLevel = process.env.NODE_ENV === 'development' ? "verbose" : "log";
export const LOG_LEVEL_ENV = `${process.env.PV_LOG_LEVEL || ""}`;