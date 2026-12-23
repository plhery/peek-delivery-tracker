import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';

// A cold server on a busy runner can take longer than an assertion's 5 s to
// answer its first page, and the port reserved for it can be taken before it
// binds: wait until it answers or exits, and try another port when it exits.
export async function freePort() {
  const reservation = createServer();
  reservation.listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  const address = reservation.address();
  if (!address || typeof address === 'string') throw new Error('No test port available');
  await new Promise<void>((resolve) => reservation.close(() => resolve()));
  return address.port;
}

/** A production server of the build in .next of its own, which a test may stop. */
export async function dedicatedOrigin() {
  for (let attempt = 1; ; attempt += 1) {
    const port = await freePort();
    const child = spawn(process.execPath, ['.next/standalone/server.js'], {
      env: { ...process.env, HOSTNAME: '127.0.0.1', PORT: String(port) },
      stdio: ['ignore', 'ignore', 'pipe'],
    });
    let errors = '';
    child.stderr.on('data', (chunk: Buffer) => { errors = (errors + chunk.toString()).slice(-2_000); });
    let running = true;
    const exited = once(child, 'exit').then(() => { running = false; });
    const url = `http://127.0.0.1:${port}`;
    // Asked to end, the server first finishes the answers under way, and one whose browser has gone may never finish.
    const stop = async () => {
      if (running) child.kill('SIGTERM');
      const insist = setTimeout(() => { child.kill('SIGKILL'); }, 5_000);
      await exited;
      clearTimeout(insist);
    };
    const deadline = Date.now() + 60_000;
    while (running && Date.now() < deadline) {
      const status = await fetch(url, { signal: AbortSignal.timeout(15_000) })
        .then(async (response) => { await response.arrayBuffer(); return response.status; })
        .catch(() => 0);
      if (status === 200) return { url, stop };
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    const exitedEarly = !running;
    await stop();
    if (!exitedEarly || attempt === 3) {
      throw new Error(`The dedicated server on port ${port} ${exitedEarly ? 'exited' : 'did not answer'}: ${errors}`);
    }
  }
}
