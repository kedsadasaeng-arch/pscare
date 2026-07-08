import { NextResponse } from "next/server";

import { hasPermission } from "@/lib/auth/rbac";
import { publishPostNow } from "@/lib/services/post-publish.service";
import { createClient } from "@/lib/supabase/server";

type PublishBody = {
  post_id: string;
};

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

    if (!profile || !hasPermission(profile.role, "posts.publish")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as PublishBody;

    if (!body.post_id) {
      return NextResponse.json({ error: "post_id is required" }, { status: 400 });
    }

    const result = await publishPostNow(user.id, body.post_id);

    return NextResponse.json({ data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to publish post.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
