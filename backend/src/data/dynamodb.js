// DATA_SOURCE=dynamodb: reads QuadGuardMVPInspections (pk run_id, sk record_id).
// Credentials come from environment variables only (AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY).
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, ScanCommand, PutCommand } from "@aws-sdk/lib-dynamodb";

export function createDynamoStore({ tableName, awsRegion, env }) {
  if (!env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY) {
    throw new Error("DATA_SOURCE=dynamodb needs AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY env vars");
  }
  const client = DynamoDBDocumentClient.from(
    new DynamoDBClient({
      region: awsRegion,
      credentials: {
        accessKeyId: env.AWS_ACCESS_KEY_ID,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
        ...(env.AWS_SESSION_TOKEN ? { sessionToken: env.AWS_SESSION_TOKEN } : {})
      }
    }),
    { marshallOptions: { removeUndefinedValues: true } }
  );

  async function queryPrefix(runId, prefix) {
    const items = [];
    let ExclusiveStartKey;
    do {
      const page = await client.send(
        new QueryCommand({
          TableName: tableName,
          KeyConditionExpression: "run_id = :r AND begins_with(record_id, :p)",
          ExpressionAttributeValues: { ":r": runId, ":p": prefix },
          ConsistentRead: true,
          ExclusiveStartKey
        })
      );
      items.push(...(page.Items || []));
      ExclusiveStartKey = page.LastEvaluatedKey;
    } while (ExclusiveStartKey);
    return items;
  }

  return {
    // Small projection only: run id, row key and timestamp (no STATE, no ACK items).
    async listRunItems() {
      const items = [];
      let ExclusiveStartKey;
      do {
        const page = await client.send(
          new ScanCommand({
            TableName: tableName,
            FilterExpression: "begins_with(record_id, :p)",
            ProjectionExpression: "run_id, record_id, #res.#ts, #res.processed_at",
            ExpressionAttributeNames: { "#res": "result", "#ts": "timestamp" },
            ExpressionAttributeValues: { ":p": "ROW#" },
            ExclusiveStartKey
          })
        );
        items.push(...(page.Items || []));
        ExclusiveStartKey = page.LastEvaluatedKey;
      } while (ExclusiveStartKey);
      return items;
    },
    getRows: (runId) => queryPrefix(runId, "ROW#"),
    getAcks: (runId) => queryPrefix(runId, "ACK#"),
    async putAck(item) {
      await client.send(new PutCommand({ TableName: tableName, Item: item }));
    }
  };
}
