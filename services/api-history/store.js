import { uuidv7 } from "uuidv7";
import * as dynamoDbLib from "../../libs/dynamodb-v3.js";
import { NOT_DELETED_FILTER, NOT_DELETED_NAMES } from "../../libs/dynamo-soft-delete.js";

const PK = "DIARY";

/**
 * @description Persistencia para entradas de diario (historia del día / multi-adjunto).
 */
export async function findByPublicId(tableName, id) {
  const items = await dynamoDbLib.query({
    TableName: tableName,
    IndexName: "gsiOne-index",
    KeyConditionExpression: "#g1 = :id",
    ExpressionAttributeNames: { "#g1": "gsiOne" },
    ExpressionAttributeValues: { ":id": id },
    Limit: 1,
  });
  return items?.[0] ?? null;
}

export async function listActive(tableName) {
  return dynamoDbLib.iterativeQuery({
    TableName: tableName,
    KeyConditionExpression: "pk = :pk",
    ExpressionAttributeValues: { ":pk": PK },
    FilterExpression: NOT_DELETED_FILTER,
    ExpressionAttributeNames: NOT_DELETED_NAMES,
  });
}

export function buildHistoryItem({ story, journalDate, birthdateId }) {
  const id = uuidv7();
  const now = new Date().toISOString();
  return {
    pk: PK,
    sk: `ENTRY#${id}`,
    gsiOne: id,
    id,
    story,
    journalDate,
    birthdateId: birthdateId ?? null,
    attachments: [],
    createdAt: now,
    updatedAt: now,
  };
}

export async function listByBirthdate(tableName, birthdateId) {
  return dynamoDbLib.iterativeQuery({
    TableName: tableName,
    KeyConditionExpression: "pk = :pk",
    ExpressionAttributeValues: { ":pk": PK, ":bid": birthdateId },
    FilterExpression: `${NOT_DELETED_FILTER} AND birthdateId = :bid`,
    ExpressionAttributeNames: NOT_DELETED_NAMES,
  });
}

export async function insert(tableName, item) {
  return dynamoDbLib.put({
    TableName: tableName,
    Item: item,
  });
}

export async function softDelete(tableName, pk, sk) {
  const now = new Date().toISOString();
  return dynamoDbLib.update({
    TableName: tableName,
    Key: { pk, sk },
    UpdateExpression: "SET #del = :t, updatedAt = :u",
    ExpressionAttributeNames: { "#del": "deletedAt" },
    ExpressionAttributeValues: { ":t": now, ":u": now },
  });
}

export async function updateStory(tableName, pk, sk, { story, journalDate }) {
  const sets = [];
  const values = { ":u": new Date().toISOString() };

  if (story !== undefined) {
    sets.push("story = :s");
    values[":s"] = story;
  }
  if (journalDate !== undefined) {
    sets.push("journalDate = :jd");
    values[":jd"] = journalDate;
  }
  if (sets.length === 0) {
    const err = new Error("No hay campos para actualizar");
    err.statusCode = 400;
    throw err;
  }
  sets.push("updatedAt = :u");

  return dynamoDbLib.update({
    TableName: tableName,
    Key: { pk, sk },
    UpdateExpression: `SET ${sets.join(", ")}`,
    ExpressionAttributeValues: values,
  });
}

/**
 * @description Añade metadatos de adjunto tras subir a S3 (list_append).
 */
export async function registerAttachment(tableName, pk, sk, att) {
  const now = new Date().toISOString();
  const entry = {
    ...att,
    registeredAt: now,
  };
  return dynamoDbLib.update({
    TableName: tableName,
    Key: { pk, sk },
    UpdateExpression:
      "SET attachments = list_append(if_not_exists(attachments, :empty), :a), updatedAt = :u",
    ExpressionAttributeValues: {
      ":empty": [],
      ":a": [entry],
      ":u": now,
    },
  });
}
