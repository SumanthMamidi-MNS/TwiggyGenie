import type { Ctx } from '../ctx.js';
import { advanceAllDue } from './orders.js';

/**
 * Drives order transitions. The timer exists only while active orders exist, so an idle
 * app lets a serverless database sleep. Reads also catch up lazily, so a restart loses nothing.
 */
export class Simulator {
  private timer: NodeJS.Timeout | null = null;
  private stopped = false;
  private running: Promise<void> | null = null;
  constructor(private readonly getCtx: () => Ctx) {}

  get active(): boolean { return this.timer !== null; }

  /** Makes sure a timer is scheduled for the next due transition. Cheap to call repeatedly. */
  kick(): void {
    if (this.stopped || this.timer) return;
    void this.schedule();
  }

  private async schedule(): Promise<void> {
    const ctx = this.getCtx();
    if (this.timer || this.stopped) return;
    try {
      const r = await ctx.db.query<{ n: number | null }>('SELECT min(next_transition_at) AS n FROM orders WHERE next_transition_at IS NOT NULL');
      const next = r.rows[0]?.n ?? null;
      if (next === null || this.stopped || this.timer) return;
      const wait = Math.min(2_000_000_000, Math.max(50, next - ctx.now()));
      this.timer = setTimeout(() => {
        this.timer = null;
        this.running = this.tick().catch(() => undefined).finally(() => { this.running = null; });
      }, wait);
      this.timer.unref();
    } catch { /* database closing or unavailable; the next read will kick again */ }
  }

  /** Advances all due orders now, then schedules the next wake-up if any order is still active. */
  async tick(): Promise<void> {
    const ctx = this.getCtx();
    if (this.stopped) return;
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    const { nextAt } = await advanceAllDue(ctx);
    if (nextAt !== null) this.kick();
  }

  async stop(): Promise<void> {
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    await this.running;
  }
}
