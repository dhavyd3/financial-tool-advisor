import type { Template, Zone } from "@/modules/templates/schema";

export interface RadarDatum {
  pillar: string;
  value: number;
  max: number;
}

/** Map pillar scores into the shape the themed radar chart consumes. */
export function toRadarData(
  template: Template,
  pillarScores: Record<string, number>,
): RadarDatum[] {
  return template.pillars.map((p) => ({
    pillar: p.name,
    value: pillarScores[p.id] ?? 0,
    max: p.max,
  }));
}

/** Look up a zone by id, defaulting to the first band. */
export function zoneById(template: Template, id: string): Zone {
  return template.zones.find((z) => z.id === id) ?? template.zones[0];
}
