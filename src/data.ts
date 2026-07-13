import type { IndexFile, RelationshipIndex } from "./types";

let cache: RelationshipIndex | null = null;

export async function loadIndex(): Promise<RelationshipIndex> {
  if (cache) return cache;
  const res = await fetch(`${import.meta.env.BASE_URL}relationship-index.json`);
  if (!res.ok) throw new Error(`Failed to load relationship-index.json: ${res.status}`);
  const file = (await res.json()) as IndexFile;
  cache = file.relationship_index;
  return cache;
}
