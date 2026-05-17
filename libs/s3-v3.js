import { getAWSConfigs } from "./configs.js";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let s3;

const initClient = async () => {
  const config = await getAWSConfigs();
  // SDK v3 ≥3.600 agrega checksums CRC32 por defecto, lo que rompe PUT desde el browser
  // a URLs presignadas (el cliente no envía el header x-amz-checksum-crc32).
  s3 = new S3Client({
    ...config,
    requestChecksumCalculation: 'when_required',
    responseChecksumValidation: 'when_required',
  });
};

export const putPresignedUrl = async (params, expiresIn = 300) => {
  if (!s3) await initClient();
  const command = new PutObjectCommand(params);
  return getSignedUrl(s3, command, { expiresIn });
};

export const getPresignedUrl = async (params, expiresIn = 300) => {
  if (!s3) await initClient();
  const command = new GetObjectCommand(params);
  return getSignedUrl(s3, command, { expiresIn });
};

export const deleteObject = async (params) => {
  if (!s3) await initClient();
  await s3.send(new DeleteObjectCommand(params));
};
