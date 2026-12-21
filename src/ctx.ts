import type { Config } from './config.js';
import type { Db } from './db/index.js';
import type { AppEvents } from './events.js';
import type { Catalogue } from './services/catalogue.js';
import type { Simulator } from './services/simulator.js';

export interface Ctx {
  db: Db;
  config: Config;
  catalogue: Catalogue;
  events: AppEvents;
  simulator: Simulator;
  now(): number;
}
