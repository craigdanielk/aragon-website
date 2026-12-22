import net from "node:net";

// The browser tests use five ports in a row. Two runs on one machine need
// different ones: ARAGON_TEST_PORT=4400 npm run test:e2e
const first = Number(process.env.ARAGON_TEST_PORT ?? 4312);
if (!Number.isInteger(first) || first < 1024 || first > 65531) throw new Error("ARAGON_TEST_PORT must be a port from 1024 to 65531");
export const PORTS = { site: first, api: first + 1, postgrest: first + 2, studio: first + 3, other: first + 4 };

const answers = (port, host) => new Promise((resolve) => {
  const socket = net.connect({ port, host });
  const done = (taken) => { socket.destroy(); resolve(taken); };
  socket.once("connect", () => done(true)).once("error", () => done(false));
});

/** Stops the run at once if anything already listens on one of its ports. */
export async function assertPortsFree() {
  for (const [use, port] of Object.entries(PORTS))
    for (const host of ["127.0.0.1", "::1"])
      if (await answers(port, host)) throw new Error(`Port ${port} (${use}) is already in use. Set ARAGON_TEST_PORT to use other ports.`);
}
