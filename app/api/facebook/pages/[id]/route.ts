import { NextResponse } from "next/server";

import { updateFacebookPage } from "@/lib/services/facebook-pages.service";
import { createClient } from "@/lib/supabase/server";
import { updateFacebookPageSchema } from "@/lib/validations/facebook-page";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateFacebookPageSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const page = await updateFacebookPage(user.id, id, parsed.data);

    return NextResponse.json({ data: page });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update page.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
