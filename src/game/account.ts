import { useSyncExternalStore } from "react";
import { TAVERN_ITEMS } from "./tavernCatalog";
import { getUnlocks } from "./unlocks";

interface AuthUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
  is_anonymous?: boolean;
}
interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  token_type?: string;
  user: AuthUser;
}
interface LocalPlayerProfile {
  gold: number;
  wins: number;
  losses: number;
  inventory: string[];
  loadouts: Record<string, string>;
  equippedMusic: string;
  avatarId: string;
  selectedArena: string;
  migrationId?: string;
  migrationNewAccount?: boolean;
  migrationUserId?: string;
}
export interface AccountSnapshot {
  configured: boolean;
  loading: boolean;
  user: AuthUser | null;
  guestMode: boolean;
  username: string;
  gold: number;
  wins: number;
  losses: number;
  inventory: string[];
  loadouts: Record<string, string>;
  equippedMusic: string;
  avatarId: string;
  selectedArena: string;
  message: string;
}

const URL = (import.meta.env.VITE_SUPABASE_URL ?? "").trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
const PUBLIC_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";
const SESSION_KEY = "aurin-supabase-session"; // Stored per tab so two players can use separate accounts in parallel.
const LOCAL_PROFILE_KEY = "aurin-local-player-v1";
const ACCOUNT_ARENA_PREFIX = "aurin-account-arena:";
const configured = Boolean(URL && PUBLIC_KEY);

const defaultLocalProfile = (): LocalPlayerProfile => ({
  gold: 500,
  wins: 0,
  losses: 0,
  inventory: [],
  loadouts: {},
  equippedMusic: "battle",
  avatarId: "claire",
  selectedArena: "aurin",
});

function readLocalProfile(): LocalPlayerProfile {
  if (typeof window === "undefined") return defaultLocalProfile();
  try {
    const raw = window.localStorage.getItem(LOCAL_PROFILE_KEY);
    if (!raw) return defaultLocalProfile();
    const value = JSON.parse(raw) as Partial<LocalPlayerProfile>;
    return {
      gold: Number.isFinite(value.gold) ? Math.max(0, Number(value.gold)) : 500,
      wins: Number.isFinite(value.wins) ? Math.max(0, Number(value.wins)) : 0,
      losses: Number.isFinite(value.losses) ? Math.max(0, Number(value.losses)) : 0,
      inventory: Array.isArray(value.inventory) ? value.inventory.filter((v): v is string => typeof v === "string") : [],
      loadouts: value.loadouts && typeof value.loadouts === "object" ? value.loadouts : {},
      equippedMusic: typeof value.equippedMusic === "string" ? value.equippedMusic : "battle",
      avatarId: typeof value.avatarId === "string" ? value.avatarId : "claire",
      selectedArena: typeof value.selectedArena === "string" ? value.selectedArena : "aurin",
      ...(typeof value.migrationId === "string" ? { migrationId: value.migrationId } : {}),
      ...(typeof value.migrationNewAccount === "boolean" ? { migrationNewAccount: value.migrationNewAccount } : {}),
      ...(typeof value.migrationUserId === "string" ? { migrationUserId: value.migrationUserId } : {}),
    };
  } catch {
    return defaultLocalProfile();
  }
}

function hasStoredGuestProfile(): boolean {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(LOCAL_PROFILE_KEY) !== null;
  } catch {
    return false;
  }
}

let guestProfile = readLocalProfile();
let guestDirty = hasStoredGuestProfile();
let session: AuthSession | null = null;
let snapshot: AccountSnapshot = {
  configured,
  loading: false,
  user: null,
  guestMode: true,
  username: "Visitante",
  ...guestProfile,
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
function publishGuest(message = ""): void {
  publish({
    configured,
    loading: false,
    user: null,
    guestMode: true,
    username: "Visitante",
    ...guestProfile,
    message,
  });
}
function saveGuestProfile(next: LocalPlayerProfile, message = ""): void {
  guestProfile = next;
  guestDirty = true;
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(next));
  } catch {
    // Keep the current visit playable even when browser storage is unavailable.
  }
  if (!snapshot.user) publishGuest(message);
}
function readStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const tabSession = window.sessionStorage.getItem(SESSION_KEY);
    if (tabSession) return JSON.parse(tabSession) as AuthSession;
    // One-time migration from the old shared localStorage session.
    const legacy = window.localStorage.getItem(SESSION_KEY);
    if (!legacy) return null;
    const parsed = JSON.parse(legacy) as AuthSession;
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(parsed));
    window.localStorage.removeItem(SESSION_KEY);
    return parsed;
  } catch {
    return null;
  }
}
function saveSession(next: AuthSession | null): void {
  session = next;
  if (typeof window !== "undefined") {
    try {
      if (next) window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      else window.sessionStorage.removeItem(SESSION_KEY);
      // Never keep the active session shared between tabs.
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // The session remains available for this tab even when storage is disabled.
    }
  }
}
function saveAccountArena(userId: string, arenaId: string): void {
  try {
    window.localStorage.setItem(ACCOUNT_ARENA_PREFIX + userId, arenaId);
  } catch {
    // Arena selection remains active for this visit.
  }
}
function readAccountArena(userId: string): string {
  try {
    return window.localStorage.getItem(ACCOUNT_ARENA_PREFIX + userId) ?? "aurin";
  } catch {
    return "aurin";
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
    headers: { apikey: PUBLIC_KEY, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const raw = await response.text();
  const data = raw ? JSON.parse(raw) as unknown : null;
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
  const data = raw ? JSON.parse(raw) as unknown : null;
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
  const refreshed = await authRequest<AuthSession>("token?grant_type=refresh_token", { refresh_token: session.refresh_token });
  const next = {
    ...refreshed,
    expires_at: refreshed.expires_at ?? Math.floor(Date.now() / 1000) + (refreshed.expires_in ?? 3600),
  };
  saveSession(next);
  return next;
}
export async function ensureOnlineGuestSession(): Promise<void> {
  if (snapshot.user) return;
  if (!configured) throw new Error("O Online precisa da conexão com o Supabase.");
  publish({ loading: true, message: "" });
  try {
    const username = `Visitante_${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const data = await authRequest<AuthSession>("signup", { data: { username } });
    if (!data.access_token || !data.user?.id) {
      throw new Error("O Supabase não retornou uma sessão de visitante.");
    }
    const next = sessionFromAuth({ ...data, user: { ...data.user, is_anonymous: true } });
    saveSession(next);
    publish({
      configured,
      loading: false,
      user: next.user,
      guestMode: true,
      username,
      ...guestProfile,
      message: "Você entrou como visitante. Suas partidas não contam para o ranking.",
    });
  } catch (error) {
    publish({ loading: false, message: error instanceof Error ? error.message : "Não foi possível entrar como visitante." });
    throw error;
  }
}
export async function getAccountAccessToken(): Promise<string> {
  return (await freshSession()).access_token;
}
async function loadProfile(): Promise<void> {
  const active = await freshSession();
  const userId = encodeURIComponent(active.user.id);
  const [profiles, inventory, loadouts] = await Promise.all([
    restRequest<Array<{ username: string; gold: number; wins: number; losses: number; equipped_music: string; avatar_id?: string }>>(
      `player_profiles?select=username,gold,wins,losses,equipped_music,avatar_id&user_id=eq.${userId}`, active.access_token),
    restRequest<Array<{ item_id: string }>>(
      `player_inventory?select=item_id&user_id=eq.${userId}`, active.access_token),
    restRequest<Array<{ character_id: string; skin_id: string }>>(
      `player_loadouts?select=character_id,skin_id&user_id=eq.${userId}`, active.access_token),
  ]);
  const profile = profiles[0];
  if (!profile) throw new Error("O perfil desta conta ainda não foi criado no servidor. Entre em contato com o suporte.");
  let selectedArena = readAccountArena(active.user.id);
  // This column is added by SUPABASE_TAVERN_LOCAL_MIGRATION.sql. Older projects
  // keep working until that one-time migration is executed.
  try {
    const arenas = await restRequest<Array<{ equipped_arena: string }>>(
      `player_profiles?select=equipped_arena&user_id=eq.${userId}`, active.access_token);
    if (arenas[0]?.equipped_arena) {
      selectedArena = arenas[0].equipped_arena;
      saveAccountArena(active.user.id, selectedArena);
    }
  } catch {
    // Use this device's saved selection until the SQL migration is applied.
  }
  publish({
    configured,
    loading: false,
    user: active.user,
    guestMode: false,
    username: profile?.username ?? String(active.user.user_metadata?.["username"] ?? active.user.email ?? "Jogador"),
    gold: profile?.gold ?? 0,
    wins: profile?.wins ?? 0,
    losses: profile?.losses ?? 0,
    inventory: inventory.map((row) => row.item_id),
    loadouts: Object.fromEntries(loadouts.map((row) => [row.character_id, row.skin_id])),
    equippedMusic: profile?.equipped_music ?? "battle",
    avatarId: profile?.avatar_id ?? String(active.user.user_metadata?.["avatar_id"] ?? "claire"),
    selectedArena,
    message: "",
  });
}
function sessionFromAuth(data: AuthSession): AuthSession {
  return {
    ...data,
    expires_at: data.expires_at ?? Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600),
  };
}
async function migrateGuestProfile(userId: string, accessToken: string, isNewAccount = false): Promise<boolean> {
  if (!guestDirty) return true;
  const sameMigrationTarget = guestProfile.migrationUserId === userId;
  const migrationId = sameMigrationTarget && guestProfile.migrationId
    ? guestProfile.migrationId
    : `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const migrationNewAccount = sameMigrationTarget && guestProfile.migrationNewAccount !== undefined
    ? guestProfile.migrationNewAccount
    : isNewAccount;
  if (!sameMigrationTarget || !guestProfile.migrationId || guestProfile.migrationNewAccount === undefined) {
    guestProfile = { ...guestProfile, migrationId, migrationNewAccount, migrationUserId: userId };
    try {
      window.localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(guestProfile));
    } catch {
      // The in-memory migration ID is still reused during this visit.
    }
  }
  const items = [...new Set([...guestProfile.inventory, ...getUnlocks().map((id) => `character:${id}`)])];
  await restRequest("rpc/merge_guest_tavern_state", accessToken, {
    method: "POST",
    body: JSON.stringify({
      p_migration_id: migrationId,
      p_is_new_account: migrationNewAccount,
      p_guest_gold: guestProfile.gold,
      p_guest_wins: guestProfile.wins,
      p_guest_losses: guestProfile.losses,
      p_item_ids: items,
      p_loadouts: guestProfile.loadouts,
      p_equipped_music: guestProfile.equippedMusic,
      p_equipped_arena: guestProfile.selectedArena,
    }),
  });
  try {
    const backupKey = `aurin-local-backup:${userId}:${Date.now()}`;
    window.localStorage.setItem(backupKey, JSON.stringify(guestProfile));
    window.localStorage.removeItem(LOCAL_PROFILE_KEY);
  } catch {
    // A successful server transfer is still valid if backup storage is unavailable.
  }
  guestProfile = defaultLocalProfile();
  guestDirty = false;
  return true;
}
async function playerAuthRequest(action: "signup" | "signin", payload: Record<string, unknown>): Promise<AuthSession> {
  if (!configured) throw new Error("Configure o Supabase para ativar as contas.");
  const response = await fetch(`${URL}/functions/v1/player-auth`, {
    method: "POST",
    headers: { apikey: PUBLIC_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });
  const raw = await response.text();
  const data = raw ? JSON.parse(raw) as Record<string, unknown> : {};
  if (!response.ok) throw new Error(messageOf(data, "Não foi possível acessar sua conta."));
  const next = data["session"] as AuthSession | undefined;
  if (!next?.access_token || !next.refresh_token || !next.user) throw new Error("O serviço de contas retornou uma sessão inválida.");
  return sessionFromAuth(next);
}
async function finishAuthentication(next: AuthSession, successMessage: string, isNewAccount: boolean): Promise<void> {
  saveSession(next);
  let migrationMessage = "";
  try {
    await migrateGuestProfile(next.user.id, next.access_token, isNewAccount);
  } catch (error) {
    migrationMessage = error instanceof Error
      ? ` Seus dados locais continuam salvos neste aparelho; a migração será tentada novamente depois. (${error.message})`
      : " Seus dados locais continuam salvos neste aparelho; a migração ainda está pendente.";
  }
  try {
    await loadProfile();
    if (migrationMessage) publish({ message: successMessage + migrationMessage });
    else publish({ message: successMessage });
  } catch (error) {
    publish({
      configured,
      loading: false,
      user: next.user,
      guestMode: false,
      username: String(next.user.user_metadata?.["username"] ?? next.user.email ?? "Jogador"),
      message: successMessage + " A sessão foi iniciada, mas não consegui carregar o perfil agora. Tente atualizar a tela." +
        (error instanceof Error ? ` (${error.message})` : "") + migrationMessage,
    });
  }
}
export async function createAccount(username: string, password: string, avatarId: string): Promise<void> {
  publish({ loading: true, message: "" });
  try {
    const next = await playerAuthRequest("signup", { username: username.trim(), password, avatarId });
    await finishAuthentication(next, "Conta criada! Você recebeu 500 moedas iniciais.", true);
  } catch (error) {
    publish({ loading: false, message: error instanceof Error ? error.message : "Não foi possível criar sua conta." });
    throw error;
  }
}
export async function signIn(identifier: string, password: string): Promise<void> {
  publish({ loading: true, message: "" });
  try {
    const next = await playerAuthRequest("signin", { identifier: identifier.trim(), password });
    await finishAuthentication(next, "Sessão iniciada.", false);
  } catch (error) {
    publish({ loading: false, message: error instanceof Error ? error.message : "Não foi possível entrar." });
    throw error;
  }
}
export async function restoreAccount(): Promise<void> {
  if (restorePromise) return restorePromise;
  restorePromise = (async () => {
    publish({ loading: true, message: "" });
    try {
      session = readStoredSession();
      if (session?.user.is_anonymous) {
        publish({
          configured,
          loading: false,
          user: session.user,
          guestMode: true,
          username: String(session.user.user_metadata?.["username"] ?? "Visitante"),
          ...guestProfile,
          message: "",
        });
      } else if (session) {
        await loadProfile();
        if (guestDirty) {
          try {
            const active = await freshSession();
            await migrateGuestProfile(active.user.id, active.access_token, guestProfile.migrationNewAccount ?? false);
            await loadProfile();
          } catch {
            // The guest copy remains on this device when the transfer is unavailable.
          }
        }
      } else {
        publishGuest();
      }
    } catch (error) {
      // Keep a valid tab session when only the profile request failed (e.g. temporary network outage).
      if (session) {
        publish({
          loading: false,
          user: session.user,
          guestMode: false,
          username: String(session.user.user_metadata?.["username"] ?? session.user.email ?? "Jogador"),
          message: error instanceof Error ? error.message : "Não foi possível atualizar o perfil agora.",
        });
      } else {
        publishGuest(error instanceof Error ? error.message : "Não foi possível recuperar a conta.");
      }
    }
  })().finally(() => {
    restorePromise = null;
  });
  return restorePromise;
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
    publishGuest("Você saiu da conta. O modo local continua disponível.");
  }
}
async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const active = await freshSession();
  return restRequest<T>(`rpc/${name}`, active.access_token, { method: "POST", body: JSON.stringify(args) });
}
export async function purchaseTavernItem(itemId: string): Promise<void> {
  const item = TAVERN_ITEMS.find((entry) => entry.id === itemId);
  if (!item) throw new Error("Este item não está no catálogo.");
  if (!snapshot.user) {
    if (guestProfile.inventory.includes(itemId)) throw new Error("Você já possui este item.");
    if (guestProfile.gold < item.price) throw new Error("Ouro insuficiente.");
    saveGuestProfile({
      ...guestProfile,
      gold: guestProfile.gold - item.price,
      inventory: [...guestProfile.inventory, itemId],
    }, `${item.name} adquirido no modo local.`);
    return;
  }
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
export async function submitSkinSuggestion(characterId: string, suggestion: string): Promise<void> {
  const cleaned = suggestion.trim();
  if (!characterId.trim()) throw new Error("Escolha um personagem.");
  if (cleaned.length < 5) throw new Error("Descreva a ideia com pelo menos 5 caracteres.");
  if (cleaned.length > 600) throw new Error("A sugestão deve ter no máximo 600 caracteres.");
  if (!snapshot.user) throw new Error("Entre em uma conta para enviar sua sugestão.");

  const active = await freshSession();
  await restRequest("skin_suggestions", active.access_token, {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      user_id: active.user.id,
      username: snapshot.username || "Jogador",
      character_id: characterId,
      suggestion: cleaned,
    }),
  });
}

export async function equipTavernSkin(characterId: string, skinId: string): Promise<void> {
  if (!snapshot.user) {
    if (skinId !== "default" && !guestProfile.inventory.includes(skinId)) throw new Error("Você ainda não possui esta skin.");
    saveGuestProfile({ ...guestProfile, loadouts: { ...guestProfile.loadouts, [characterId]: skinId } }, "Aparência salva no aparelho.");
    return;
  }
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
  if (!snapshot.user) {
    const item = TAVERN_ITEMS.find((entry) => entry.category === "music" && entry.targetId === trackId);
    if (item && item.price > 0 && !guestProfile.inventory.includes(item.id)) throw new Error("Você ainda não possui esta música.");
    saveGuestProfile({ ...guestProfile, equippedMusic: trackId }, "Trilha salva no aparelho.");
    return;
  }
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
export async function equipTavernArena(arenaId: string): Promise<void> {
  if (!snapshot.user) {
    const item = TAVERN_ITEMS.find((entry) => entry.category === "arenas" && entry.targetId === arenaId);
    if (!item || (item.price > 0 && !guestProfile.inventory.includes(item.id))) throw new Error("Esta arena ainda não foi liberada.");
    saveGuestProfile({ ...guestProfile, selectedArena: arenaId }, "Arena escolhida e salva no aparelho.");
    return;
  }
  const previousArena = snapshot.selectedArena;
  publish({ loading: true, message: "" });
  try {
    await rpc("equip_tavern_arena", { p_arena_id: arenaId });
    saveAccountArena(snapshot.user.id, arenaId);
    await loadProfile();
    publish({ message: "Arena escolhida e salva na sua conta." });
  } catch (error) {
    publish({
      loading: false,
      selectedArena: previousArena,
      message: error instanceof Error ? `Não foi possível salvar a arena: ${error.message}` : "Não foi possível salvar a arena.",
    });
    throw error;
  }
}
export async function claimMatchGold(sourceId: string, amount: number, won: boolean): Promise<void> {
  if (!snapshot.user || snapshot.user.is_anonymous) {
    saveGuestProfile({
      ...guestProfile,
      gold: guestProfile.gold + amount,
      wins: guestProfile.wins + (won ? 1 : 0),
      losses: guestProfile.losses + (won ? 0 : 1),
    }, `+${amount} moedas pela ${won ? "vitória" : "partida"}!`);
    return;
  }
  try {
    await rpc("claim_match_reward", { p_source_id: sourceId, p_amount: amount, p_won: won });
    await loadProfile();
    publish({ message: `+${amount} moedas pela ${won ? "vitória" : "partida"}!` });
  } catch (error) {
    publish({ loading: false, message: error instanceof Error ? `Não foi possível salvar o ouro: ${error.message}` : "Não foi possível salvar o ouro." });
  }
}
export async function claimTowerCharacter(characterId: string, runId: string): Promise<void> {
  if (!snapshot.user || snapshot.user.is_anonymous) {
    const itemId = `character:${characterId}`;
    if (TAVERN_ITEMS.some((item) => item.id === itemId) && !guestProfile.inventory.includes(itemId)) {
      saveGuestProfile({ ...guestProfile, inventory: [...guestProfile.inventory, itemId] }, "Novo personagem registrado no modo local.");
    }
    return;
  }
  try {
    await rpc("claim_tower_character", { p_character_id: characterId, p_run_id: runId });
    await loadProfile();
  } catch {
    // Keep the existing browser unlock even if account sync is not configured yet.
  }
}
