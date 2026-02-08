"use server";

import { auth } from "@/auth";
import { checkEntitlement } from "@/lib/entitlements";
import { downloadLimiter } from "@/lib/rate-limit";
import { templateFileExists, getPresignedDownloadUrl } from "@/lib/r2";
import { prisma } from "@/lib/prisma";

export type DownloadActionState = {
  url?: string;
  error?: string;
};

const DEFAULT_VERSION = "1.0.0";

export async function initiateDownload(
  slug: string,
  version?: string,
  isFreeTemplate = false
): Promise<DownloadActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be signed in." };
  }

  const userId = session.user.id;
  const fileVersion = version ?? DEFAULT_VERSION;

  if (!downloadLimiter.check(userId)) {
    return { error: "Download rate limit exceeded. Please try again later." };
  }

  // DB fallback rate limit
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentDownloads = await prisma.download.count({
    where: { userId, downloadedAt: { gte: oneHourAgo } },
  });

  if (recentDownloads >= 10) {
    return { error: "Download rate limit exceeded. Please try again later." };
  }

  const entitlement = await checkEntitlement(userId, slug, isFreeTemplate);

  if (!entitlement.granted) {
    return { error: "You do not have access to this template." };
  }

  const exists = await templateFileExists(slug, fileVersion);
  if (!exists) {
    return { error: "Template file not found." };
  }

  const presignedUrl = await getPresignedDownloadUrl(slug, fileVersion);

  await prisma.download.create({
    data: {
      userId,
      templateSlug: slug,
      version: fileVersion,
    },
  });

  return { url: presignedUrl };
}
