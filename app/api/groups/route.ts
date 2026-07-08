import { NextResponse } from "next/server";

import {
  createPageGroup,
  getPageGroupsForUser,
} from "@/lib/services/page-groups.service";
import { createClient } from "@/lib/supabase/server";
import { pageGroupSchema } from "@/lib/validations/page-group";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const groups = await getPageGroupsForUser(user.id);

    return NextResponse.json({ data: groups });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch groups.";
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

    const body = await request.json();
    const parsed = pageGroupSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const group = await createPageGroup(user.id, parsed.data);

    return NextResponse.json({ data: group }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create group.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
