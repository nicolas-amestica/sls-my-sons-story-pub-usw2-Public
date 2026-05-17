import { getAWSConfigs } from "./configs.js";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  BatchGetCommand,
  DynamoDBDocumentClient,
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";

let dynamoDb;

const initClient = async () => {
  const config = await getAWSConfigs();
  dynamoDb = DynamoDBDocumentClient.from(new DynamoDBClient(config));
};

export const query = async (params) => {
  try {
    if (!dynamoDb) await initClient();
    const result = await dynamoDb.send(new QueryCommand(params));
    const { Items } = result;
    if (!Items || Items.length === 0) return null;
    return Items;
  } catch (e) {
    console.log("DYNAMODB_QUERY_ERROR", { error: e.message });
    throw e;
  }
};

export const getOne = async (params) => {
  if (!dynamoDb) await initClient();
  const { Item } = await dynamoDb.send(new GetCommand(params));
  return Item ?? null;
};

export const iterativeQuery = async (params) => {
  if (!dynamoDb) await initClient();
  let lastEvaluatedKey = null;
  let items = [];
  do {
    const { Items, LastEvaluatedKey } = await dynamoDb.send(
      new QueryCommand({
        ...params,
        ExclusiveStartKey: lastEvaluatedKey || undefined,
      })
    );
    items = [...items, ...(Items || [])];
    lastEvaluatedKey = LastEvaluatedKey;
  } while (lastEvaluatedKey);
  return items;
};

export const put = async (params) => {
  const p = { ...params, ReturnConsumedCapacity: "TOTAL" };
  if (!dynamoDb) await initClient();
  await dynamoDb.send(new PutCommand(p));
  return params?.Item ?? null;
};

export const remove = async (params) => {
  const p = { ...params, ReturnValues: "ALL_OLD" };
  if (!dynamoDb) await initClient();
  const { Attributes } = await dynamoDb.send(new DeleteCommand(p));
  return Attributes ? params.Key : null;
};

export const update = async (params) => {
  const p = { ...params, ReturnValues: params.ReturnValues || "ALL_NEW" };
  if (!dynamoDb) await initClient();
  const { Attributes } = await dynamoDb.send(new UpdateCommand(p));
  return Attributes ?? null;
};

export const batchGet = async (params) => {
  if (!dynamoDb) await initClient();
  const result = await dynamoDb.send(new BatchGetCommand(params));
  return result.Responses ?? {};
};

export const scan = async (params) => {
  if (!dynamoDb) await initClient();
  const { Items } = await dynamoDb.send(new ScanCommand(params));
  return Items?.length ? Items : [];
};
