import { createFixtureStore } from "./fixture.js";
import { createDynamoStore } from "./dynamodb.js";

export function createStore(config) {
  if (config.dataSource === "dynamodb") return createDynamoStore(config);
  return createFixtureStore(config.fixturesDir || undefined);
}
