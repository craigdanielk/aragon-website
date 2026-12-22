import { lookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";

// Everything that is not the public internet.
const blocked = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked.addSubnet(net, bits, "ipv4");
// For IPv6, only global unicast is allowed, minus the ranges that wrap IPv4 or are reserved.
const globalV6 = new BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");
for (const [net, bits] of [["2001::", 23], ["2001:db8::", 32], ["2002::", 16], ["3fff::", 20]] as const)
  blocked.addSubnet(net, bits, "ipv6");

export function isPublicAddress(ip: string): boolean {
  const family = isIP(ip);
  if (family === 4) return !blocked.check(ip, "ipv4");
  if (family === 6) return globalV6.check(ip, "ipv6") && !blocked.check(ip, "ipv6");
  return false;
}

// Checked at the moment of connecting, so a name cannot pass a check and then
// resolve somewhere else.
const publicLookup: LookupFunction = (hostname, options, callback) =>
  lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, "", 0);
    if (!addresses.length || !addresses.every((a) => isPublicAddress(a.address)))
      return callback(new Error("Address not allowed"), "", 0);
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });

function parseTarget(address: string, base?: string): URL {
  const url = new URL(address, base);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Address not allowed");
  if (url.port || url.username || url.password) throw new Error("Address not allowed");
  if (isIP(host) && !isPublicAddress(host)) throw new Error("Address not allowed");
  return url;
}

function getOnce(url: URL, signal: AbortSignal, maxBytes: number): Promise<{ location?: string; text: string }> {
  return new Promise((resolve, reject) => {
    const get = url.protocol === "https:" ? https.get : http.get;
    const request = get(
      url,
      {
        signal,
        lookup: publicLookup,
        agent: false,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; ARAGONBot/1.0)", Accept: "text/html", "Accept-Encoding": "identity" },
      },
      (response) => {
        const { statusCode = 0, headers } = response;
        if (statusCode >= 300 && statusCode < 400 && headers.location) {
          response.destroy();
          return resolve({ location: headers.location, text: "" });
        }
        const chunks: Buffer[] = [];
        let size = 0;
        const finish = () => resolve({ text: Buffer.concat(chunks).toString("utf8") });
        response.on("data", (chunk: Buffer) => {
          chunks.push(chunk);
          size += chunk.length;
          if (size >= maxBytes) {
            finish();
            response.destroy();
          }
        });
        response.on("end", finish);
        response.on("error", reject);
      }
    );
    request.on("error", reject);
  });
}

/** Fetches a visitor-supplied web page, refusing anything that is not public. */
export async function fetchPublicPage(address: string, { timeoutMs = 15_000, maxBytes = 1_000_000 } = {}): Promise<string> {
  const signal = AbortSignal.timeout(timeoutMs);
  let url = parseTarget(address);
  for (let hop = 0; hop < 5; hop++) {
    const { location, text } = await getOnce(url, signal, maxBytes);
    if (!location) return text;
    url = parseTarget(location, url.href);
  }
  throw new Error("Too many redirects");
}
