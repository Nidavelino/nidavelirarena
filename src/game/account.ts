import { useSyncExternalStore } from "react";

interface AuthUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}

interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  token_type?: string;
  user: AuthUser;
}

export interface AccountSnapshot {
  configured: boolean;
  loading: boolean;
  user: AuthUser | null;
  username: string;
  gold: number;
  wins: number;
  losses: number;
  inventory: string[];
  loadouts: Record<string, string>;
  equippedMusic: string;
  avatarId: string;
  message: string;
}

const URL = (import.meta.env.VITE_SUPABASE_URL ?? "").trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
const PUBLIC_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";
const SESSION_KEY = "aurin-supabase-session";
const configured = Boolean(URL && PUBLIC_KEY);

let session: AuthSession | null = null;
let snapshot: AccountSnapshot = {
  configured,
  loading: false,
  user: null,
  username: "",
  gold: 0,
  wins: 0,
  losses: 0,
  inventory: [],
  loadouts: {},
  equippedMusic: "battle",
  avatarId: "claire",
  message: "",
};
const listeners = new Set<() => void>();
let restorePromise: Promise<void> | null = null;

function publish(patch: Partial<AccountSnapshot>): void {
  snapshot = { ...snapshot, ...patch };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAccountSnapshot(): AccountSnapshot {
  return snapshot;
}

export function useAccount(): AccountSnapshot {
  return useSyncExternalStore(subscribe, getAccountSnapshot, getAccountSnapshot);
}

function readStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

function saveSession(next: AuthSession | null): void {
  session = next;
  if (typeof window !== "undefined") {
    try {
      if (next) window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      else window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // The session remains available for this tab even when storage is disabled.
    }
  }
}

function messageOf(body: unknown, fallback: string): string {
  if (body && typeof body === "object") {
    const value = body as Record<string, unknown>;
    for (const key of ["message", "msg", "error_description", "error"]) {
      if (typeof value[key] === "string" && value[key]) return value[key] as string;
    }
  }
  return fallback;
}

async function authRequest<T>(path: string, body?: unknown): Promise<T> {
  if (!configured) throw new Error("Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY para ativar as contas.");
  const response = await fetch(`${URL}/auth/v1/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      apikey: PUBLIC_KEY,
      "Content-Type": "application/json",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const raw = await response.text();
  const data = raw ? (JSON.parse(raw) as unknown) : null;
  if (!response.ok) throw new Error(messageOf(data, "Não foi possível completar a autenticação."));
  return data as T;
}

async function restRequest<T>(path: string, accessToken: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: PUBLIC_KEY,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const raw = await response.text();
  const data = raw ? (JSON.parse(raw) as unknown) : null;
  if (!response.ok) throw new Error(messageOf(data, "Falha ao acessar o perfil."));
  return data as T;
}

async function freshSession(): Promise<AuthSession> {
  if (!session) {
    session = readStoredSession();
    if (!session) throw new Error("Entre na sua conta para continuar.");
  }
  const expiry = session.expires_at ?? 0;
  if (expiry > Math.floor(Date.now() / 1000) + 60) return session;
  const refreshed = await authRequest<AuthSession>("token?grant_type=refresh_token", {
    refresh_token: session.refresh_token,
  });
  const next = {
    ...refreshed,
    expires_at: refreshed.expires_at ?? Math.floor(Date.now() / 1000) + (refreshed.expires_in ?? 3600),
  };
  saveSession(next);
  return next;
}

export async function getAccountAccessToken(): Promise<string> {
  const active = await freshSession();
  return active.access_token;
}

async function loadProfile(): Promise<void> {
  const active = await freshSession();
  const userId = encodeURIComponent(active.user.id);
  const [profiles, inventory, loadouts] = await Promise.all([
    restRequest<Array<{ username: string; gold: number; wins: number; losses: number; equipped_music: string; avatar_id?: string }>>(
      `player_profiles?select=username,gold,wins,losses,equipped_music,avatar_id&user_id=eq.${userId}`,
      active.access_token,
    ),
    restRequest<Array<{ item_id: string }>>(
      `player_inventory?select=item_id&user_id=eq.${userId}`,
      active.access_token,
    ),
    restRequest<Array<{ character_id: string; skin_id: string }>>(
      `player_loadouts?select=character_id,skin_id&user_id=eq.${userId}`,
      active.access_token,
    ),
  ]);
  const profile = profiles[0];
  publish({
    configured,
    loading: false,
    user: active.user,
    username: profile?.username ?? String(active.user.user_metadata?.["username"] ?? active.user.email ?? "Jogador"),
    gold: profile?.gold ?? 0,
    wins: profile?.wins ?? 0,
    losses: profile?.losses ?? 0,
    inventory: inventory.map((row) => row.item_id),
    loadouts: Object.fromEntries(loadouts.map((row) => [row.character_id, row.skin_id])),
    equippedMusic: profile?.equipped_music ?? "battle",
    avatarId: profile?.avatar_id ?? String(active.user.user_metadata?.["avatar_id"] ?? "claire"),
    message: "",
  });
}

function sessionFromAuth(data: AuthSession): AuthSession {
  return {
    ...data,
    expires_at: data.expires_at ?? Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600),
  };
}

export async function restoreAccount(): Promise<void> {
  if (restorePromise) return restorePromise;
  restorePromise = (async () => {
    publish({ configured, loading: true, message: "" });
    try {
      session = readStoredSession();
      if (session) await loadProfile();
      else publish({ loading: false, user: null, gold: 0, inventory: [], loadouts: {}, wins: 0, losses: 0, avatarId: "claire" });
    } catch (error) {
      saveSession(null);
      publish({
        loading: false,
        user: null,
        gold: 0,
        inventory: [],
        loadouts: {},
        wins: 0,
        losses: 0,
        avatarId: "claire",
        message: error instanceof Error ? error.message : "Não foi possível recuperar a conta.",
      });
    }
  })().finally(() => {
    restorePromise = null;
  });
  return restorePromise;
}

async function playerAuthRequest(action: "signup" | "signin", payload: Record<string, unknown>): Promise<AuthSession> {
  if (!configured) throw new Error("Configure o Supabase para ativar as contas.");
  const response = await fetch(`${URL}/functions/v1/player-auth`, {
    method: "POST",
    headers: { apikey: PUBLIC_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });
  const raw = await response.text();
  const data = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
  if (!response.ok) throw new Error(messageOf(data, "Não foi possível acessar sua conta."));
  const next = data["session"] as AuthSession | undefined;
  if (!next?.access_token || !next.refresh_token || !next.user) {
    throw new Error("O serviço de contas retornou uma sessão inválida.");
  }
  return sessionFromAuth(next);
}

export async function createAccount(username: string, password: string, avatarId: string): Promise<void> {
  publish({ loading: true, message: "" });
  try {
    const next = await playerAuthRequest("signup", { username: username.trim(), password, avatarId });
    saveSession(next);
    await loadProfile();
    publish({ message: "Conta criada! Você recebeu 500 moedas iniciais." });
  } catch (error) {
    publish({ loading: false, message: error instanceof Error ? error.message : "Não foi possível criar sua conta." });
    throw error;
  }
}

export async function signIn(identifier: string, password: string): Promise<void> {
  publish({ loading: true, message: "" });
  try {
    const next = await playerAuthRequest("signin", { identifier: identifier.trim(), password });
    saveSession(next);
    await loadProfile();
    publish({ message: "Sessão iniciada." });
  } catch (error) {
    publish({ loading: false, message: error instanceof Error ? error.message : "Não foi possível entrar." });
    throw error;
  }
}

export async function signOut(): Promise<void> {
  const active = session ?? readStoredSession();
  try {
    if (active && configured) {
      await fetch(`${URL}/auth/v1/logout`, {
        method: "POST",
        headers: { apikey: PUBLIC_KEY, Authorization: `Bearer ${active.access_token}` },
      });
    }
  } catch {
    // A sessão local é encerrada mesmo quando o Supabase estiver temporariamente offline.
  } finally {
    saveSession(null);
    publish({ user: null, username: "", gold: 0, wins: 0, losses: 0, inventory: [], loadouts: {}, equippedMusic: "battle", avatarId: "claire", loading: false, message: "Você saiu da conta." });
  }
}

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const active = await freshSession();
  return restRequest<T>(`rpc/${name}`, active.access_token, { method: "POST", body: JSON.stringify(args) });
}

export async function purchaseTavernItem(itemId: string): Promise<void> {
  publish({ loading: true, message: "" });
  try {
    await rpc("purchase_tavern_item", { p_item_id: itemId });
    await loadProfile();
    publish({ message: "Compra concluída. O item foi adicionado à sua conta." });
  } catch (error) {
    publish({ loading: false, message: error instanceof Error ? error.message : "Não foi possível concluir a compra." });
    throw error;
  }
}

export async function equipTavernSkin(characterId: string, skinId: string): Promise<void> {
  publish({ loading: true, message: "" });
  try {
    await rpc("equip_tavern_skin", { p_character_id: characterId, p_skin_id: skinId });
    await loadProfile();
    publish({ message: "Skin equipada." });
  } catch (error) {
    publish({ loading: false, message: error instanceof Error ? error.message : "Não foi possível equipar a skin." });
    throw error;
  }
}

export async function equipTavernMusic(trackId: string): Promise<void> {
  publish({ loading: true, message: "" });
  try {
    await rpc("equip_tavern_music", { p_track_id: trackId });
    await loadProfile();
    publish({ message: "Trilha equipada para as lutas comuns." });
  } catch (error) {
    publish({ loading: false, message: error instanceof Error ? error.message : "Não foi possível equipar a música." });
    throw error;
  }
}

export async function claimMatchGold(sourceId: string, amount: number, won: boolean): Promise<void> {
  if (!snapshot.user) return;
  try {
    await rpc("claim_match_reward", { p_source_id: sourceId, p_amount: amount, p_won: won });
    await loadProfile();
    publish({ message: `+${amount} moedas pela ${won ? "vitória" : "partida"}!` });
  } catch (error) {
    publish({ loading: false, message: error instanceof Error ? `Não foi possível salvar o ouro: ${error.message}` : "Não foi possível salvar o ouro." });
  }
}

export async function claimTowerCharacter(characterId: string, runId: string): Promise<void> {
  if (!snapshot.user) return;
  try {
    await rpc("claim_tower_character", { p_character_id: characterId, p_run_id: runId });
    await loadProfile();
  } catch {
    // Keep the existing browser unlock even if account sync is not configured yet.
  }
}
