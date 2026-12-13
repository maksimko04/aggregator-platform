import { randomBytes } from "node:crypto";
import { CreateBucketCommand, DeleteObjectCommand, GetObjectCommand, HeadBucketCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { config } from "./config";

const s3 = new S3Client({
  endpoint: config.s3.endpoint,
  region: "us-east-1",
  forcePathStyle: true,
  credentials: { accessKeyId: config.s3.accessKey, secretAccessKey: config.s3.secretKey },
});
const Bucket = config.s3.bucket;

export async function initStorage() {
  try {
    await s3.send(new HeadBucketCommand({ Bucket }));
  } catch {
    await s3.send(new CreateBucketCommand({ Bucket }));
  }
}

export async function uploadFile(prefix: string, body: Buffer, contentType: string): Promise<string> {
  const key = `${prefix}-${randomBytes(16).toString("hex")}`;
  await s3.send(new PutObjectCommand({ Bucket, Key: key, Body: body, ContentType: contentType }));
  return key;
}

export async function getFile(key: string) {
  return s3.send(new GetObjectCommand({ Bucket, Key: key }));
}

export async function deleteFile(key: string | null | undefined) {
  if (key) await s3.send(new DeleteObjectCommand({ Bucket, Key: key }));
}
