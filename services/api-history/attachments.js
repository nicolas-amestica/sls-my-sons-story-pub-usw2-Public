import { ulid } from "ulid";
import { putPresignedUrl, getPresignedUrl } from "../../libs/s3-v3.js";

/**
 * @param {string} historyId
 * @param {string} fileName
 * @returns {string}
 */
export function buildAttachmentKey(historyId, fileName) {
  const safe = (fileName || "file").replace(/[^a-zA-Z0-9._-]/g, "_");
  return `historias/${historyId}/${ulid()}-${safe}`;
}

/**
 * @param {string} key
 * @param {string} historyId
 * @returns {boolean}
 */
export function keyBelongsToHistory(key, historyId) {
  return typeof key === "string" && key.startsWith(`historias/${historyId}/`);
}

/**
 * @param {string} bucket
 * @param {string} key
 * @param {string} contentType
 * @param {number} [expiresIn]
 */
export async function presignPut(bucket, key, contentType, expiresIn = 600) {
  return putPresignedUrl({ Bucket: bucket, Key: key, ContentType: contentType }, expiresIn);
}

/**
 * @param {string} bucket
 * @param {string} key
 * @param {number} [expiresIn]
 */
export async function presignGet(bucket, key, expiresIn = 600) {
  return getPresignedUrl({ Bucket: bucket, Key: key }, expiresIn);
}
