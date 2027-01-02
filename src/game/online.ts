import { getAccountAccessToken } from "./account";

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? "").trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

export interface OnlineRoom {
  room_code: string;
  host_user_id: string;
  host_username: string;
  host_fighter_id: string;
  host_ready: boolean;
  guest_user_id: string | null;
  guest_username: string | null;
  guest_fighter_id: string | null;
  guest_ready: boolean;
  status: "waiting" | "ready";
  created_at: string;
  updated_at: string;
}

function errorMessage(body: unknown): string {
  if (body && typeof body === "object") {
    const value = body as Record<string, unknown>;
    for (const key of ["message", "details", "hint", "error"]) {
      if (typeof value[key] === "string" && value[key]) return value[key] as string;
    }
  }
  return "Não foi possível acessar as salas online.";
}

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error("As variáveis do Supabase ainda não estão configuradas.");
  const token = await getAccountAccessToken();
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const raw = await response.text();
  const data = raw ? (JSON.parse(raw) as unknown) : null;
  if (!response.ok) throw new Error(errorMessage(data));
  return data as T;
}

async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  return request<T>(`rpc/${name}`, "POST", args);
}

export async function createOnlineRoom(): Promise<OnlineRoom> {
  const rows = await rpc<OnlineRoom[]>("create_online_room");
  if (!rows[0]) throw new Error("O Supabase não retornou a sala criada.");
  return rows[0];
}

export async function joinOnlineRoom(code: string): Promise<OnlineRoom> {
  const rows = await rpc<OnlineRoom[]>("join_online_room", { p_room_code: code.trim().toUpperCase() });
  if (!rows[0]) throw new Error("Não foi possível entrar nessa sala.");
  return rows[0];
}

export async function getOnlineRoom(code: string): Promise<OnlineRoom | null> {
  const rows = await request<OnlineRoom[]>(
    `online_rooms?select=room_code,host_user_id,host_username,host_fighter_id,host_ready,guest_user_id,guest_username,guest_fighter_id,guest_ready,status,created_at,updated_at&room_code=eq.${encodeURIComponent(code)}&limit=1`,
  );
  return rows[0] ?? null;
}

export async function setOnlineFighter(characterId: string): Promise<OnlineRoom> {
  const rows = await rpc<OnlineRoom[]>("set_online_fighter", { p_character_id: characterId });
  if (!rows[0]) throw new Error("Não foi possível salvar o lutador escolhido.");
  return rows[0];
}

export async function setOnlineReady(ready: boolean): Promise<OnlineRoom> {
  const rows = await rpc<OnlineRoom[]>("set_online_ready", { p_ready: ready });
  if (!rows[0]) throw new Error("Não foi possível atualizar sua confirmação.");
  return rows[0];
}

export async function leaveOnlineRoom(): Promise<void> {
  await rpc<null>("leave_online_room");
}


export interface OnlineLeaderboardEntry {
  rank_position: number;
  username: string;
  avatar_id: string;
  wins: number;
  losses: number;
}

export async function getOnlineLeaderboard(limit = 50): Promise<OnlineLeaderboardEntry[]> {
  return rpc<OnlineLeaderboardEntry[]>("get_online_leaderboard", { p_limit: limit });
}


/** Host creates or resumes the server-side match record after both players are ready. */
export async function beginOnlineMatch(roomCode: string): Promise<string> {
  return rpc<string>("begin_online_match", { p_room_code: roomCode.trim().toUpperCase() });
}

/** Each participant independently confirms the same winner; the server counts once. */
export async function submitOnlineMatchResult(matchId: string, winnerUserId: string): Promise<string> {
  return rpc<string>("submit_online_match_result", { p_match_id: matchId, p_winner_user_id: winnerUserId });
}
