import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { wrapLanguageModel, type LanguageModel } from 'ai';
import type { Config } from '../config.js';

type Wrappable = Parameters<typeof wrapLanguageModel>[0]['model'];
const REST_MS = 20_000;

/** The provider refused for now: over the rate limit, or overloaded. */
export const isBusy = (e: unknown): boolean => [429, 500, 503].includes((e as { statusCode?: number } | null)?.statusCode ?? 0);

/**
 * Uses `backup` when `primary` is busy, then leaves the primary alone for a short while.
 * Gemini's free limits are counted per model, so a second model gives a busy app more room at no cost.
 */
export function withBackup(primary: Wrappable, backup: Wrappable, now: () => number = Date.now): LanguageModel {
  let restUntil = 0;
  return wrapLanguageModel({
    model: primary,
    middleware: {
      wrapStream: async ({ doStream, params }) => {
        if (now() >= restUntil) {
          try { return await doStream(); } catch (e) {
            if (!isBusy(e)) throw e;
            restUntil = now() + REST_MS;
          }
        }
        return (backup as unknown as { doStream(p: typeof params): ReturnType<typeof doStream> }).doStream(params);
      },
    },
  });
}

/** Genie's model from the settings, or undefined when there is no key. */
export function modelFromConfig(config: Config): LanguageModel | undefined {
  if (!config.geminiApiKey) return undefined;
  const google = createGoogleGenerativeAI({ apiKey: config.geminiApiKey });
  const primary = google(config.geminiModel);
  const backup = config.geminiBackupModel;
  return backup && backup !== config.geminiModel ? withBackup(primary, google(backup)) : primary;
}
