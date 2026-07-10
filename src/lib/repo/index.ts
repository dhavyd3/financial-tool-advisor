import "server-only";
import { FileRepository } from "./fileRepo";
import { SupabaseRepository } from "./supabaseRepo";
import type { Repository } from "./types";

/**
 * Repository factory (server-only). Returns the Supabase repo when the three
 * Supabase env vars are present, otherwise the zero-config file repo. Cached as
 * a module singleton so we don't re-create clients per request.
 *
 * `import "server-only"` makes the build fail loudly if this module is ever
 * pulled into a client bundle — the service-role key must never ship to the
 * browser.
 */
let singleton: Repository | null = null;

function useSupabase(): boolean {
  return Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export function getRepo(): Repository {
  if (singleton) return singleton;
  singleton = useSupabase() ? new SupabaseRepository() : new FileRepository();
  return singleton;
}

export type { Repository } from "./types";
export type {
  AssessmentRecord,
  AssessmentOutcome,
  ReferralRecord,
  TemplateRecord,
  CreateAssessmentInput,
} from "./types";
