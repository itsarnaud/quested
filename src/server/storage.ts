import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

// Public media (avatars) live in an S3-compatible bucket (OVH Object Storage in
// production, SeaweedFS locally). Each object is uploaded as public-read, while
// the bucket itself stays private: avatars are readable, the listing is not.

let client: S3Client | undefined;

function getClient(): S3Client {
  client ??= new S3Client({
    endpoint: requireEnv("S3_ENDPOINT"),
    region: requireEnv("S3_REGION"),
    credentials: {
      accessKeyId: requireEnv("S3_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("S3_SECRET_ACCESS_KEY"),
    },
    // Bucket in the path (https://endpoint/bucket/key) works on every
    // S3-compatible provider, without wildcard DNS.
    forcePathStyle: true,
  });
  return client;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

/** Public URL of an object: S3_PUBLIC_URL (no trailing slash) + key. */
export function publicUrl(key: string, base = requireEnv("S3_PUBLIC_URL")): string {
  return `${base.replace(/\/+$/, "")}/${key.replace(/^\/+/, "")}`;
}

/** Uploads (or overwrites) a public object and returns its public URL. */
export async function uploadPublicObject(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<string> {
  await getClient().send(
    new PutObjectCommand({
      Bucket: requireEnv("S3_BUCKET"),
      Key: key,
      Body: body,
      ContentType: contentType,
      ACL: "public-read",
      // Callers cache-bust with a query string when they overwrite a key, so
      // browsers and proxies can keep each URL for a long time.
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return publicUrl(key);
}
