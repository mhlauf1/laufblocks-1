import {
  S3Client,
  GetObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function getR2Client(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error("R2 credentials are not configured");
  }

  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
}

// Lazy R2 client — defers construction so builds pass without R2 env vars.
export const r2Client = new Proxy({} as S3Client, {
  get(_target, prop: string | symbol) {
    const client = getR2Client();
    const value = client[prop as keyof S3Client];
    if (typeof value === "function") {
      return value.bind(client);
    }
    return value;
  },
});

const getBucket = () => process.env.R2_BUCKET_NAME ?? "lauf-blocks-templates";

/**
 * Build the S3 object key for a template zip.
 * Format: templates/{slug}/v{version}.zip
 */
function objectKey(templateSlug: string, version: string): string {
  return `templates/${templateSlug}/v${version}.zip`;
}

/**
 * Generate a presigned download URL for a template zip.
 * Default expiry: 5 minutes (300 seconds).
 */
export async function getPresignedDownloadUrl(
  templateSlug: string,
  version: string,
  expiresIn = 300
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: getBucket(),
    Key: objectKey(templateSlug, version),
  });

  return getSignedUrl(r2Client, command, { expiresIn });
}

/**
 * Check whether the template file exists in R2 before issuing a download URL.
 */
export async function templateFileExists(
  templateSlug: string,
  version: string
): Promise<boolean> {
  try {
    await r2Client.send(
      new HeadObjectCommand({
        Bucket: getBucket(),
        Key: objectKey(templateSlug, version),
      })
    );
    return true;
  } catch {
    return false;
  }
}
