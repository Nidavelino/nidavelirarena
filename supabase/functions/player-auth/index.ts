import { createClient } from "npm:@supabase/supabase-js@2";
import { acceptedPublicKey, publicKeysFromEnvironment } from "./publicKeys.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,18}$/;
const AVATARS = new Set([
  "claire", "guts", "severino", "darkkano", "zahir", "wanheada",
  "ember", "glando", "kahel", "kryde", "brunj", "misty", "lucifer",
  "john", "bruce", "draella", "yukio", "valefor", "inosuke",
]);

function keyFromEnvironment(name: string, legacyName?: string): string {
  const raw = Deno.env.get(name);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const key = parsed["default"] ?? Object.values(parsed)[0];
      if (typeof key === "string" && key.length > 0) return key;
    } catch {
      // Some older projects expose a single key as a plain string.
      if (raw.length > 20) return raw;
    }
  }
  return legacyName ? (Deno.env.get(legacyName) ?? "") : "";
}

function response(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function accountEmail(username: string, supabaseUrl: string): string {
  const projectDomain = new URL(supabaseUrl).hostname;
  return `${username.trim().toLowerCase()}@${projectDomain}`;
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return response({ error: "Método não permitido." }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const secretKey = keyFromEnvironment("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
    const publicKeys = publicKeysFromEnvironment(
      Deno.env.get("SUPABASE_PUBLISHABLE_KEYS"),
      Deno.env.get("SUPABASE_ANON_KEY"),
    );
    if (!supabaseUrl || !secretKey || publicKeys.length === 0) {
      return response({ error: "O Supabase ainda não disponibilizou as chaves necessárias para a função." }, 500);
    }
    const publishableKey = acceptedPublicKey(request.headers.get("apikey"), publicKeys);
    if (!publishableKey) {
      return response({ error: "Chave pública inválida." }, 401);
    }

    const admin = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
    const publicClient = createClient(supabaseUrl, publishableKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });

    const body = await request.json() as Record<string, unknown>;
    const action = body["action"];
    const password = typeof body["password"] === "string" ? body["password"] : "";

    if (password.length < 3 || password.length > 72) {
      return response({ error: "A senha precisa ter entre 3 e 72 caracteres." }, 400);
    }

    let email = "";
    if (action === "signup") {
      const username = typeof body["username"] === "string" ? body["username"].trim() : "";
      const avatarId = typeof body["avatarId"] === "string" ? body["avatarId"] : "claire";

      if (!USERNAME_PATTERN.test(username)) {
        return response({ error: "Use de 3 a 18 caracteres: letras, números ou sublinhado." }, 400);
      }
      if (!AVATARS.has(avatarId)) {
        return response({ error: "Escolha um dos retratos disponíveis." }, 400);
      }

      const { data: existing, error: lookupError } = await admin
        .from("player_profiles")
        .select("user_id")
        .eq("username", username)
        .maybeSingle();

      if (lookupError) {
        return response({ error: "Não foi possível verificar o nome. Execute SUPABASE_USERNAME_ACCOUNTS_SETUP.sql e tente novamente." }, 500);
      }
      if (existing) {
        return response({ error: "Esse nome já está sendo usado. Escolha outro." }, 409);
      }

      email = accountEmail(username, supabaseUrl);
      const { error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { username, avatar_id: avatarId },
      });
      if (createError) {
        const message = createError.message.toLowerCase();
        if (
          message.includes("already") ||
          message.includes("registered") ||
          message.includes("unique") ||
          message.includes("duplicate") ||
          message.includes("player_profiles_username_ci_unique")
        ) {
          return response({ error: "Esse nome já está sendo usado. Escolha outro." }, 409);
        }
        return response({ error: createError.message }, 400);
      }
    } else if (action === "signin") {
      const identifier = typeof body["identifier"] === "string" ? body["identifier"].trim() : "";
      if (!identifier) return response({ error: "Informe seu nome de jogador." }, 400);

      if (identifier.includes("@")) {
        // Compatibility with accounts created earlier using a real e-mail address.
        email = identifier;
      } else {
        if (!USERNAME_PATTERN.test(identifier)) {
          return response({ error: "Informe um nome de jogador válido." }, 400);
        }
        email = accountEmail(identifier, supabaseUrl);
      }
    } else {
      return response({ error: "Ação de conta inválida." }, 400);
    }

    const { data, error: signInError } = await publicClient.auth.signInWithPassword({ email, password });
    if (signInError || !data.session) {
      return response({
        error: action === "signup"
          ? "A conta foi criada, mas não foi possível iniciar a sessão. Tente entrar com seu nome e senha."
          : "Nome ou senha incorretos.",
      }, action === "signup" ? 503 : 401);
    }

    return response({ session: data.session });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro inesperado no serviço de contas.";
    return response({ error: message }, 500);
  }
});
