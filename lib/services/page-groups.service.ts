import type {
  PageGroupMembership,
  PageGroupRecord,
  PageGroupWithPages,
  PageGroupsByPageId,
} from "@/lib/groups/types";
import type { PageGroupInput } from "@/lib/validations/page-group";
import { createClient } from "@/lib/supabase/server";

type RawGroupItem = {
  page_id: string;
  facebook_pages: {
    id: string;
    page_name: string;
    picture_url: string | null;
    facebook_page_id: string;
    is_active: boolean;
  } | null;
};

type RawGroupRow = PageGroupRecord & {
  page_group_items: RawGroupItem[] | null;
};

function mapGroupRow(row: RawGroupRow): PageGroupWithPages {
  const pages = (row.page_group_items ?? [])
    .map((item) => item.facebook_pages)
    .filter((page): page is NonNullable<typeof page> => page !== null)
    .sort((a, b) => a.page_name.localeCompare(b.page_name, "th"));

  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    description: row.description,
    color: row.color,
    is_active: row.is_active,
    created_at: row.created_at,
    updated_at: row.updated_at,
    page_count: pages.length,
    pages,
  };
}

async function syncGroupPages(userId: string, groupId: string, pageIds: string[]) {
  const supabase = await createClient();

  if (pageIds.length > 0) {
    const { data: validPages, error: pagesError } = await supabase
      .from("facebook_pages")
      .select("id")
      .eq("user_id", userId)
      .in("id", pageIds);

    if (pagesError) {
      throw new Error(pagesError.message);
    }

    const validPageIds = new Set((validPages ?? []).map((page) => page.id as string));
    const invalidPageIds = pageIds.filter((pageId) => !validPageIds.has(pageId));

    if (invalidPageIds.length > 0) {
      throw new Error("พบเพจที่ไม่ถูกต้องในรายการที่เลือก");
    }
  }

  const { data: existingItems, error: existingError } = await supabase
    .from("page_group_items")
    .select("id, page_id")
    .eq("group_id", groupId)
    .eq("user_id", userId);

  if (existingError) {
    throw new Error(existingError.message);
  }

  const existingPageIds = new Set((existingItems ?? []).map((item) => item.page_id as string));
  const nextPageIds = new Set(pageIds);

  const toRemove = (existingItems ?? [])
    .filter((item) => !nextPageIds.has(item.page_id as string))
    .map((item) => item.id as string);

  const toAdd = pageIds.filter((pageId) => !existingPageIds.has(pageId));

  if (toRemove.length > 0) {
    const { error: removeError } = await supabase
      .from("page_group_items")
      .delete()
      .in("id", toRemove);

    if (removeError) {
      throw new Error(removeError.message);
    }
  }

  if (toAdd.length > 0) {
    const { error: insertError } = await supabase.from("page_group_items").insert(
      toAdd.map((pageId) => ({
        group_id: groupId,
        page_id: pageId,
        user_id: userId,
      })),
    );

    if (insertError) {
      throw new Error(insertError.message);
    }
  }
}

export async function getPageGroupsForUser(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("page_groups")
    .select(
      `
      id,
      user_id,
      name,
      description,
      color,
      is_active,
      created_at,
      updated_at,
      page_group_items (
        page_id,
        facebook_pages (
          id,
          page_name,
          picture_url,
          facebook_page_id,
          is_active
        )
      )
    `,
    )
    .eq("user_id", userId)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  // Supabase generated types may fail to infer nested relationships in TS,
  // but the runtime shape is correct for our select clause.
  return ((data ?? []) as unknown as RawGroupRow[]).map(mapGroupRow);
}

export async function getPageGroupById(userId: string, groupId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("page_groups")
    .select(
      `
      id,
      user_id,
      name,
      description,
      color,
      is_active,
      created_at,
      updated_at,
      page_group_items (
        page_id,
        facebook_pages (
          id,
          page_name,
          picture_url,
          facebook_page_id,
          is_active
        )
      )
    `,
    )
    .eq("user_id", userId)
    .eq("id", groupId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return mapGroupRow(data as unknown as RawGroupRow);
}

export async function createPageGroup(userId: string, input: PageGroupInput) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("page_groups")
    .insert({
      user_id: userId,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      color: input.color,
      is_active: input.is_active,
    })
    .select("id")
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      throw new Error("มีกลุ่มชื่อนี้อยู่แล้ว");
    }

    throw new Error(error?.message ?? "สร้างกลุ่มไม่สำเร็จ");
  }

  await syncGroupPages(userId, data.id as string, input.page_ids);

  const group = await getPageGroupById(userId, data.id as string);

  if (!group) {
    throw new Error("สร้างกลุ่มไม่สำเร็จ");
  }

  return group;
}

export async function updatePageGroup(userId: string, groupId: string, input: PageGroupInput) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("page_groups")
    .update({
      name: input.name.trim(),
      description: input.description?.trim() || null,
      color: input.color,
      is_active: input.is_active,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("id", groupId);

  if (error) {
    if (error.code === "23505") {
      throw new Error("มีกลุ่มชื่อนี้อยู่แล้ว");
    }

    throw new Error(error.message);
  }

  await syncGroupPages(userId, groupId, input.page_ids);

  const group = await getPageGroupById(userId, groupId);

  if (!group) {
    throw new Error("ไม่พบกลุ่มที่ต้องการแก้ไข");
  }

  return group;
}

export async function deletePageGroup(userId: string, groupId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("page_groups")
    .delete()
    .eq("user_id", userId)
    .eq("id", groupId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getPageGroupsByPageId(userId: string): Promise<PageGroupsByPageId> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("page_group_items")
    .select(
      `
      page_id,
      page_groups (
        id,
        name,
        color
      )
    `,
    )
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  const result: PageGroupsByPageId = {};

  type RawMembershipRow = {
    page_id: string;
    page_groups: PageGroupMembership | null;
  };

  for (const item of (data ?? []) as unknown as RawMembershipRow[]) {
    const group = item.page_groups;
    const pageId = item.page_id;

    if (!group) {
      continue;
    }

    if (!result[pageId]) {
      result[pageId] = [];
    }

    result[pageId].push(group);
  }

  for (const pageId of Object.keys(result)) {
    result[pageId].sort((a, b) => a.name.localeCompare(b.name, "th"));
  }

  return result;
}

export async function getActivePageGroupsForUser(userId: string) {
  const groups = await getPageGroupsForUser(userId);
  return groups.filter((group) => group.is_active);
}
