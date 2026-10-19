import { openDB } from "idb";
import { stateSchema } from "../../shared/traffic/schemas";
import type { State } from "../../shared/traffic/types";
export const emptyState: State = { version: 1, projects: [], imports: [], audits: [] };
const db = () =>
  openDB("traffic-inspector", 1, {
    upgrade(database) {
      database.createObjectStore("workspace");
    },
  });
export async function loadState(): Promise<State> {
  const database = await db();
  try {
    const value = await database.get("workspace", "state");
    return value ? stateSchema.parse(value) : structuredClone(emptyState);
  } finally {
    database.close();
  }
}
export async function saveState(state: State) {
  const validated = stateSchema.parse(state);
  const database = await db();
  try {
    await database.put("workspace", validated, "state");
  } finally {
    database.close();
  }
}
