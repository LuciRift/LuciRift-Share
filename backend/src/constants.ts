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
 * `req.ip` is what the rate limiter buckets on and what the sign-in audit log
 * records, so trusting the header unconditionally - which this app used to do
 * with a flat `app.set("trust proxy", true)`, ignoring the documented
 * TRUST_PROXY variable entirely - let any client claim any address and walk
 * past both.
 *
 * Express is given a HOP COUNT rather than a list of trusted addresses. That
 * distinction matters: with a list such as "loopback", Express treats loopback
 * addresses appearing *inside* the header as trusted too and keeps walking
 * leftwards, so a client that sends `X-Forwarded-For: 203.0.113.9` still wins
 * once Caddy appends `127.0.0.1` behind it. A count of 1 takes exactly the
 * entry the nearest proxy appended, which a client cannot influence.
 *
 * Defaults:
 *   - Caddy ships inside this image and reaches the backend over loopback,
 *     adding one hop - unless CADDY_DISABLED=true.
 *   - TRUST_PROXY=true means another reverse proxy sits in front of Caddy,
 *     which adds one more.
 *
 * Operators with a longer chain can set TRUST_PROXY to an explicit hop count
 * (`TRUST_PROXY=3`), and anyone who really does want address-based trust can
 * pass a comma-separated list of addresses or CIDRs, which is handed to
 * Express verbatim.
 */
function resolveTrustProxy(): number | string {
  const raw = (process.env.TRUST_PROXY || "").trim();
  const isBoolean = /^(true|false)$/i.test(raw);

  if (raw !== "" && !isBoolean) {
    const hops = Number(raw);
    if (Number.isInteger(hops) && hops >= 0) return hops;

    // An address or CIDR list. Trusting specific addresses is weaker than
    // counting hops, for the reason described above, but it is what some
    // topologies need.
    return raw;
  }

  const caddyHops = process.env.CADDY_DISABLED === "true" ? 0 : 1;
  const externalProxyHops = raw.toLowerCase() === "true" ? 1 : 0;

  return caddyHops + externalProxyHops;
}

export const TRUST_PROXY = resolveTrustProxy();

export const LOG_LEVEL_AVAILABLE: LogLevel[] = ['verbose', 'debug', 'log', 'warn', 'error', 'fatal'];
export const LOG_LEVEL_DEFAULT: LogLevel = process.env.NODE_ENV === 'development' ? "verbose" : "log";
export const LOG_LEVEL_ENV = `${process.env.PV_LOG_LEVEL || ""}`;