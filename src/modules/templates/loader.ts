import { financeTemplate } from "./finance";
import {
  templateSchema,
  validateTemplateInvariants,
  type Template,
} from "./schema";

/**
 * Parse + validate an untrusted template object (e.g. loaded from the DB jsonb
 * column or a file). Throws with a readable message if anything is off, so a
 * broken sector template never scores silently wrong.
 */
export function loadTemplate(raw: unknown): Template {
  const parsed = templateSchema.parse(raw);
  const errors = validateTemplateInvariants(parsed);
  if (errors.length > 0) {
    throw new Error(`Invalid template "${parsed.id}": ${errors.join(" ")}`);
  }
  return parsed;
}

/** The bundled default finance template, validated. Used to seed the repo. */
export function getBundledFinanceTemplate(): Template {
  return loadTemplate(financeTemplate);
}
