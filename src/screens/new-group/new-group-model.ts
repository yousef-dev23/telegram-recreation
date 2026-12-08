/**
 * Pure selection logic for New Group (screens 14–15). The selection travels to the details screen as
 * a route parameter (comma-separated ids), so there is no extra store state to clean up. Node-tested.
 */
import { ME_ID, type ChatData, type ID } from '@/types/models';

/** Adds the id at the end, or removes it (keeps pick order: chips appear in the order tapped). */
export function toggleSelected(selected: readonly ID[], id: ID): ID[] {
  return selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
}

export function serializeMembers(ids: readonly ID[]): string {
  return ids.join(',');
}

/** Route parameter → known contact ids, without me, duplicates or unknown ids. */
export function parseMembers(param: string | undefined, users: ChatData['users']): ID[] {
  if (!param) return [];
  return [...new Set(param.split(',').map((s) => s.trim()))].filter((id) => id && id !== ME_ID && users[id]?.isContact);
}

/** Next is enabled with at least one member (screen 14). */
export function canContinue(selected: readonly ID[]): boolean {
  return selected.length > 0;
}

/** Create is enabled with a non-blank name and at least one member (screen 15). */
export function canCreate(name: string, members: readonly ID[]): boolean {
  return name.trim().length > 0 && members.length > 0;
}
