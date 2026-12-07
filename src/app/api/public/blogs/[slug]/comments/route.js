import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { detectSpamSubmission, sanitizePlainText } from "@/lib/spamGuard";
import BlogPost from "@/models/BlogPost";
import BlogComment from "@/models/BlogComment";
import { logError } from "@/lib/logger";

const commentSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(100),
  email: z.string().trim().email("Valid email is required.").max(160),
  message: z.string().trim().min(4, "Comment must be at least 4 characters.").max(1500),
  websiteTrap: z.string().optional().default(""),
  formStartedAt: z.union([z.number(), z.string()]).optional(),
});

export async function POST(request, context) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit({
      key: `blog_comment:${ip}`,
      limit: 6,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many comments. Please try again later." },
        { status: 429 }
      );
    }

    const { slug } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = commentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid comment." },
        { status: 400 }
      );
    }

    const spam = detectSpamSubmission({
      identityFields: [parsed.data.name],
      bodyFields: [parsed.data.message],
      email: parsed.data.email,
      honeypot: parsed.data.websiteTrap,
      startedAt: parsed.data.formStartedAt,
    });
    if (spam.isSpam) {
      if (spam.silentDrop) {
        return NextResponse.json(
          { ok: true, message: "Comment submitted for moderation." },
          { status: 201 }
        );
      }
      return NextResponse.json({ error: spam.reason }, { status: 400 });
    }

    await connectDB();
    const post = await BlogPost.findOne({ slug, status: "active" }).lean();
    if (!post) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    await BlogComment.create({
      blogPostId: post._id,
      blogLegacyId: post.legacyId || 0,
      blogSlug: post.slug,
      name: sanitizePlainText(parsed.data.name),
      email: parsed.data.email,
      message: sanitizePlainText(parsed.data.message),
      status: "pending",
    });

    return NextResponse.json(
      { ok: true, message: "Comment submitted for moderation." },
      { status: 201 }
    );
  } catch (error) {
    logError("public/blog/comments/POST", error);
    return NextResponse.json(
      { error: "Failed to submit comment." },
      { status: 500 }
    );
  }
}
