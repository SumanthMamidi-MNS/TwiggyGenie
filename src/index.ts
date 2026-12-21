import { existsSync } from 'node:fs';
import { createApp } from './app.js';
import { loadConfig } from './config.js';

if (existsSync('.env')) process.loadEnvFile('.env');

const config = loadConfig();
const { app, close } = await createApp({ config: { databaseUrl: config.databaseUrl ?? 'file:.data/pglite' } });
const server = app.listen(config.port, () => {
  console.log(`Twiggy Genie listening on http://localhost:${config.port}`);
});

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  server.close();
  await close();
  process.exit(0);
}
process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
