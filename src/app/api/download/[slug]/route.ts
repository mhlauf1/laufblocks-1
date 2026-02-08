import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { checkEntitlement } from "@/lib/entitlements";
import { downloadLimiter } from "@/lib/rate-limit";
import { templateFileExists, getPresignedDownloadUrl } from "@/lib/r2";
import { prisma } from "@/lib/prisma";

const DEFAULT_VERSION = "1.0.0";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    const signInUrl = new URL("/auth/sign-in", request.url);
    signInUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
  }

  const userId = session.user.id;

  // In-memory rate limit
  if (!downloadLimiter.check(userId)) {
    return NextResponse.json(
      { error: "Download rate limit exceeded. Please try again later." },
      { status: 429 }
    );
  }

  // DB fallback rate limit: count downloads in last hour
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentDownloads = await prisma.download.count({
    where: { userId, downloadedAt: { gte: oneHourAgo } },
  });

  if (recentDownloads >= 10) {
    return NextResponse.json(
      { error: "Download rate limit exceeded. Please try again later." },
      { status: 429 }
    );
  }

  // Entitlement check
  const version =
    request.nextUrl.searchParams.get("version") ?? DEFAULT_VERSION;
  const isFree = request.nextUrl.searchParams.get("free") === "true";

  const entitlement = await checkEntitlement(userId, slug, isFree);

  if (!entitlement.granted) {
    return NextResponse.json(
      { error: "You do not have access to this template." },
      { status: 403 }
    );
  }

  // Check file exists in R2
  const exists = await templateFileExists(slug, version);
  if (!exists) {
    return NextResponse.json(
      { error: "Template file not found." },
      { status: 404 }
    );
  }

  // Generate presigned URL
  const presignedUrl = await getPresignedDownloadUrl(slug, version);

  // Audit log
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? null;

  await prisma.download.create({
    data: {
      userId,
      templateSlug: slug,
      version,
      ipAddress: ip,
    },
  });

  return NextResponse.redirect(presignedUrl);
}
