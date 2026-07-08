import { NextResponse } from "next/server";

import { hasPermission } from "@/lib/auth/rbac";
import { schedulePost } from "@/lib/services/post-publish.service";
import { createClient } from "@/lib/supabase/server";

type ScheduleBody = {
  post_id: string;
  publish_at: string;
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

    if (!profile || !hasPermission(profile.role, "posts.schedule")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as ScheduleBody;

    if (!body.post_id || !body.publish_at) {
      return NextResponse.json({ error: "post_id and publish_at are required" }, { status: 400 });
    }

    await schedulePost(user.id, body.post_id, body.publish_at);

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to schedule post.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
