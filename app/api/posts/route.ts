import { NextResponse } from "next/server";

import { publishPostNow } from "@/lib/services/post-publish.service";
import { createPost, getPostsForUser } from "@/lib/services/posts.service";
import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/lib/auth/rbac";
import { postFormSchema } from "@/lib/validations/post";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const posts = await getPostsForUser(user.id);

    return NextResponse.json({ data: posts });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch posts.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const body = await request.json();
    const parsed = postFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    if (parsed.data.action === "publish" && profile && !hasPermission(profile.role, "posts.publish")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (
      parsed.data.action === "schedule" &&
      profile &&
      !hasPermission(profile.role, "posts.schedule")
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const post = await createPost(user.id, parsed.data);

    if (parsed.data.action === "publish") {
      const result = await publishPostNow(user.id, post.id);
      return NextResponse.json({ data: post, publish: result }, { status: 201 });
    }

    return NextResponse.json({ data: post }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create post.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
