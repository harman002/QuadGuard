// DATA_SOURCE=fixture: reads fixtures/*.json (DynamoDB-style items). ACK items are kept in memory.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "fixtures");

export function createFixtureStore(dir = DEFAULT_DIR) {
  const runs = new Map(); // run_id -> Map(record_id -> item)
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const items = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    for (const item of items) {
      if (!runs.has(item.run_id)) runs.set(item.run_id, new Map());
      runs.get(item.run_id).set(item.record_id, item);
    }
  }

  const byPrefix = (runId, prefix) =>
    [...(runs.get(runId)?.values() || [])]
      .filter((i) => i.record_id.startsWith(prefix))
      .sort((a, b) => a.record_id.localeCompare(b.record_id));

  return {
    async listRunItems() {
      return [...runs.values()].flatMap((m) => [...m.values()].filter((i) => i.record_id.startsWith("ROW#")));
    },
    async getRows(runId) {
      return byPrefix(runId, "ROW#");
    },
    async getAcks(runId) {
      return byPrefix(runId, "ACK#");
    },
    async putAck(item) {
      if (!runs.has(item.run_id)) runs.set(item.run_id, new Map());
      runs.get(item.run_id).set(item.record_id, { ...item });
    }
  };
}
