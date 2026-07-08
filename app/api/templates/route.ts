import { NextResponse } from "next/server";

import {
  computeTemplatesStats,
  createTemplate,
  getTemplatesForUser,
} from "@/lib/services/templates.service";
import { createClient } from "@/lib/supabase/server";
import { templateFormSchema } from "@/lib/validations/template";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("active") === "true";
    const templates = await getTemplatesForUser(user.id, activeOnly);

    return NextResponse.json({
      data: templates,
      stats: computeTemplatesStats(templates),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch templates.";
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
    const parsed = templateFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const template = await createTemplate(user.id, parsed.data);

    return NextResponse.json({ data: template }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create template.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
