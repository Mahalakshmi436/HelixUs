import type { SharedSpace, SharedSpaceMember } from "../types/app";
import { getSupabaseClient } from "./supabase";

function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const length = 8;
  const bytes = new Uint8Array(length);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let code = "HLX-";
  for (let i = 0; i < length; i += 1) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

export async function createPrivateSharedSpace(
  name: string,
  userId: string
): Promise<SharedSpace> {
  const supabase = getSupabaseClient();
  const inviteCode = generateInviteCode();

  const { data: space, error: spaceError } = await supabase
    .from("shared_spaces")
    .insert({
      name: name.trim(),
      invite_code: inviteCode,
      created_by: userId,
    })
    .select("id, name, invite_code, created_by")
    .single();

  if (spaceError || !space) {
    throw new Error(spaceError?.message ?? "Failed to create shared space.");
  }

  const { error: memberError } = await supabase
    .from("shared_space_members")
    .insert({
      shared_space_id: space.id,
      user_id: userId,
      role: "owner",
      status: "active",
    });

  if (memberError) {
    throw new Error(memberError.message);
  }

  return {
    id: space.id,
    name: space.name,
    inviteCode: space.invite_code,
    createdBy: space.created_by,
  };
}

export async function joinPrivateSharedSpace(
  inviteCode: string
): Promise<string> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc("join_shared_space_by_code", {
    p_invite_code: inviteCode.trim().toUpperCase(),
  });

  if (error || !data) {
    throw new Error(error?.message ?? "Could not join shared space.");
  }

  return String(data);
}

export async function fetchUserSharedSpace(
  userId: string
): Promise<{ space: SharedSpace | null; members: SharedSpaceMember[] }> {
  const supabase = getSupabaseClient();

  const { data: membership, error: memError } = await supabase
    .from("shared_space_members")
    .select("shared_space_id")
    .eq("user_id", userId)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  if (memError) {
    throw new Error(memError.message);
  }

  if (!membership) {
    return { space: null, members: [] };
  }

  const { data: space, error: spaceError } = await supabase
    .from("shared_spaces")
    .select("id, name, invite_code, created_by")
    .eq("id", membership.shared_space_id)
    .single();

  if (spaceError || !space) {
    throw new Error(spaceError?.message ?? "Failed to load shared space.");
  }

  const { data: rows, error: rosterError } = await supabase
    .from("shared_space_members")
    .select("id, shared_space_id, user_id, role, status")
    .eq("shared_space_id", space.id)
    .eq("status", "active");

  if (rosterError) {
    throw new Error(rosterError.message);
  }

  const members: SharedSpaceMember[] = (rows ?? []).map((row) => ({
    id: row.id,
    sharedSpaceId: row.shared_space_id,
    userId: row.user_id,
    displayName: row.user_id === userId ? "You" : "Partner",
    role: row.role,
    status: row.status,
  }));

  return {
    space: {
      id: space.id,
      name: space.name,
      inviteCode: space.invite_code,
      createdBy: space.created_by,
    },
    members,
  };
}
