import { uuidv7 } from "uuidv7";
import * as dynamoDbLib from "../../libs/dynamodb-v3.js";
import { NOT_DELETED_FILTER, NOT_DELETED_NAMES } from "../../libs/dynamo-soft-delete.js";
import { mergeBirthDateAndTimeToIso } from "../../libs/age-from-birth.js";

const PK = "BIRTH";

/**
 * @description Persistencia DRY para registros de nacimiento (tabla born_pub_aws2*).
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

export async function getByKeys(tableName, pk, sk) {
  return dynamoDbLib.getOne({
    TableName: tableName,
    Key: { pk, sk },
  });
}

/**
 * @param {object} input
 * @param {string} input.firstName
 * @param {string} input.lastName
 * @param {string} input.birthDate
 * @param {string} input.birthTime
 * @param {string} [input.birthDateTimeIso] - opcional; si viene, ignora merge de fecha/hora
 */
export function buildBirthItem(input) {
  const id = uuidv7();
  const birthDateTimeIso =
    input.birthDateTimeIso || mergeBirthDateAndTimeToIso(input.birthDate, input.birthTime);
  const now = new Date().toISOString();
  return {
    pk: PK,
    sk: `PROFILE#${id}`,
    gsiOne: id,
    id,
    firstName: input.firstName,
    lastName: input.lastName,
    birthDate: input.birthDate,
    birthTime: input.birthTime,
    birthDateTimeIso,
    profilePhotoKey: input.profilePhotoKey ?? null,
    createdAt: now,
    updatedAt: now,
  };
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

export async function updateBirth(tableName, pk, sk, patch) {
  const { firstName, lastName, birthDate, birthTime, birthDateTimeIso, profilePhotoKey } = patch;
  const sets = [];
  const names = {};
  const values = { ":u": new Date().toISOString() };

  if (firstName !== undefined) {
    sets.push("#fn = :fn");
    names["#fn"] = "firstName";
    values[":fn"] = firstName;
  }
  if (lastName !== undefined) {
    sets.push("#ln = :ln");
    names["#ln"] = "lastName";
    values[":ln"] = lastName;
  }
  if (birthDate !== undefined) {
    sets.push("birthDate = :bd");
    values[":bd"] = birthDate;
  }
  if (birthTime !== undefined) {
    sets.push("birthTime = :bt");
    values[":bt"] = birthTime;
  }

  let iso = birthDateTimeIso;
  if (iso === undefined && (birthDate !== undefined || birthTime !== undefined)) {
    const current = await getByKeys(tableName, pk, sk);
    if (!current) return null;
    const bd = birthDate ?? current.birthDate;
    const bt = birthTime ?? current.birthTime;
    iso = mergeBirthDateAndTimeToIso(bd, bt);
  }
  if (iso !== undefined) {
    sets.push("birthDateTimeIso = :iso");
    values[":iso"] = iso;
  }

  if (profilePhotoKey !== undefined) {
    sets.push("profilePhotoKey = :ppk");
    values[":ppk"] = profilePhotoKey;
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
    ExpressionAttributeNames: Object.keys(names).length ? names : undefined,
    ExpressionAttributeValues: values,
  });
}
