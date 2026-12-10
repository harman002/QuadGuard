import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";
import { config } from "./config.js";

const rawDdb = new DynamoDBClient({ region: config.awsRegion });
export const ddb = DynamoDBDocumentClient.from(rawDdb, {
  marshallOptions: { removeUndefinedValues: true }
});
export const s3 = new S3Client({ region: config.awsRegion });
