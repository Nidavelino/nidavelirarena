import { useEffect, useMemo, useRef, useState } from "react";
import { ensureOnlineGuestSession, useAccount } from "../account";
import { OnlinePeerLink, type PeerStatus } from "../onlinePeer";
import { BOSS_ENTRIES, ROSTER, type RosterEntry } from "../roster";
import {
  beginOnlineMatch,
  createOnlineRoom,
  getOnlineRoom,
  joinOnlineRoom,
  leaveOnlineRoom,
  setOnlineFighter,
  setOnlineReady,
  type OnlineRoom,
} from "../online";

function fighterOptions(unlocked: string[]): RosterEntry[] {
  return [...ROSTER, ...BOSS_ENTRIES].filter(
    (fighter) => fighter.playable && (fighter.locked !== true || unlocked.includes(`character:${fighter.id}`)),
  );
}

export function OnlinePanel() {
  const account = useAccount();
  const [room, setRoom] = useState<OnlineRoom | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [peerStatus, setPeerStatus] = useState<PeerStatus | null>(null);
  const [peerDetail, setPeerDetail] = useState("");
  const [ping, setPing] = useState<number | null>(null);
  const peerRef = useRef<OnlinePeerLink | null>(null);
  const handedOffRef = useRef(false);

  const fighters = useMemo(() => fighterOptions(account.inventory), [account.inventory]);
  const fighterName = (id: string | null) => [...ROSTER, ...BOSS_ENTRIES].find((fighter) => fighter.id === id)?.name ?? id ?? "Aguardando...";
  const isHost = Boolean(room && account.user && room.host_user_id === account.user.id);
  const myFighter = room ? (isHost ? room.host_fighter_id : room.guest_fighter_id) : null;
  const myReady = room ? (isHost ? room.host_ready : room.guest_ready) : false;
  const opponentReady = room ? (isHost ? room.guest_ready : room.host_ready) : false;
  const bothJoined = Boolean(room?.guest_user_id);
  const bothReady = Boolean(room && room.host_ready && room.guest_ready);

  useEffect(() => () => { if (!handedOffRef.current) peerRef.current?.close(); }, []);


  useEffect(() => {
    if (!room) return;
    let active = true;
    const refresh = async () => {
      try {
        const current = await getOnlineRoom(room.room_code);
        if (active) {
          if (current) setRoom(current);
          else {
            peerRef.current?.close();
            peerRef.current = null;
            setPeerStatus(null);
            setPing(null);
            setRoom(null);
            setMessage("A sala foi encerrada.");
          }
        }
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : "Falha ao atualizar a sala.");
      }
    };
    const timer = window.setInterval(() => void refresh(), 1800);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [room?.room_code]);

  const run = async (action: () => Promise<OnlineRoom | void>) => {
    setBusy(true);
    setMessage("");
    try {
      const next = await action();
      if (next) setRoom(next);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir a operação.");
    } finally {
      setBusy(false);
    }
  };

  if (!account.configured) {
    return <p className="setting-row p-4 text-sm text-muted-foreground">Configure as variáveis do Supabase para habilitar as salas online.</p>;
  }
  if (!account.user) {
    return (
      <div className="setting-row flex flex-col gap-3 p-4 text-center">
        <p className="font-display text-lg text-primary">Jogue Online como visitante</p>
        <p className="text-sm text-muted-foreground">Você pode criar salas e jogar sem cadastro. Partidas de visitante não entram no ranking nem salvam vitórias e derrotas na conta.</p>
        <button
          type="button"
          disabled={busy || account.loading}
          onClick={() => void run(async () => { await ensureOnlineGuestSession(); })}
          className="mode-button px-3 py-3 font-display text-sm uppercase tracking-widest disabled:opacity-50"
        >
          {busy || account.loading ? "Conectando..." : "Continuar como visitante"}
        </button>
        {message && <p role="status" className="text-xs text-muted-foreground">{message}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {!room ? (
        <>
          <div className="setting-row flex flex-col gap-2 p-4">
            <p className="font-display text-lg text-primary">Criar uma sala</p>
            {account.user?.is_anonymous && <p className="text-xs text-amber-300">Modo visitante: esta partida não conta para o ranking.</p>}
            <p className="text-sm text-muted-foreground">Crie uma sala privada e envie o código para seu adversário.</p>
            <button type="button" disabled={busy} onClick={() => void run(createOnlineRoom)} className="mode-button px-3 py-3 font-display text-sm uppercase tracking-widest disabled:opacity-50">
              {busy ? "Criando..." : "Criar sala"}
            </button>
          </div>
          <div className="setting-row flex flex-col gap-2 p-4">
            <p className="font-display text-lg text-primary">Entrar em uma sala</p>
            <label className="text-xs text-muted-foreground">
              Código de convite
              <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-F0-9]/g, "").slice(0, 6))} maxLength={6} placeholder="Ex.: A1B2C3" className="mt-1 w-full border border-border bg-background px-3 py-3 text-center font-display text-xl uppercase tracking-[0.3em] text-foreground" />
            </label>
            <button type="button" disabled={busy || code.length !== 6} onClick={() => void run(() => joinOnlineRoom(code))} className="preview-control disabled:opacity-50">
              {busy ? "Entrando..." : "Entrar com código"}
            </button>
          </div>
        </>
      ) : (
        <div className="setting-row flex flex-col gap-3 p-4">
          <div className="text-center">
            <p className="font-display text-sm uppercase tracking-widest text-muted-foreground">Código da sala</p>
            <p className="font-display text-4xl tracking-[0.25em] text-primary">{room.room_code}</p>
            <button type="button" onClick={() => void navigator.clipboard?.writeText(room.room_code)} className="preview-control mt-2">Copiar código</button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="border border-primary/30 p-3 text-left">
              <p className="font-display text-xs uppercase tracking-widest text-primary">Anfitrião</p>
              <p className="mt-1 font-semibold text-foreground">{room.host_username}</p>
              <p className="text-sm text-muted-foreground">{fighterName(room.host_fighter_id)}</p>
              <p className={`mt-1 text-xs ${room.host_ready ? "text-emerald-400" : "text-muted-foreground"}`}>{room.host_ready ? "Pronto" : "Escolhendo..."}</p>
            </div>
            <div className="border border-ember/30 p-3 text-left">
              <p className="font-display text-xs uppercase tracking-widest text-ember">Adversário</p>
              <p className="mt-1 font-semibold text-foreground">{room.guest_username ?? "Aguardando jogador..."}</p>
              <p className="text-sm text-muted-foreground">{fighterName(room.guest_fighter_id)}</p>
              <p className={`mt-1 text-xs ${room.guest_ready ? "text-emerald-400" : "text-muted-foreground"}`}>{room.guest_ready ? "Pronto" : "Escolhendo..."}</p>
            </div>
          </div>

          <label className="flex flex-col gap-2 text-left text-sm text-muted-foreground">
            Seu lutador
            <select
              value={myFighter ?? ""}
              disabled={busy}
              onChange={(event) => void run(() => setOnlineFighter(event.target.value))}
              className="w-full border border-border bg-background px-3 py-3 font-display text-base text-foreground"
            >
              {fighters.map((fighter) => <option key={fighter.id} value={fighter.id}>{fighter.name}</option>)}
            </select>
          </label>

          {bothReady && (
            <div className="border border-primary/25 bg-background/50 p-3 text-center">
              <p className="font-display text-xs uppercase tracking-widest text-primary">Conexão entre jogadores</p>
              <p className="mt-1 text-sm text-foreground">{peerStatus === "connected" ? "Conexão direta estabelecida" : peerStatus === "connecting" ? "Conectando..." : peerStatus === "failed" ? "Falha na conexão" : peerStatus === "disconnected" ? "Conexão interrompida" : "Prontos para testar a conexão"}</p>
              {peerDetail && <p className="mt-1 text-xs text-muted-foreground">{peerDetail}</p>}
              {ping !== null && <p className="mt-1 font-display text-sm text-primary">Ping P2P: {ping} ms</p>}
              <button
                type="button"
                disabled={peerStatus === "connecting" || peerStatus === "connected"}
                onClick={() => {
                  peerRef.current?.close();
                  setPeerStatus("connecting");
                  setPeerDetail("Abrindo canal direto...");
                  const peer = new OnlinePeerLink({
                    roomCode: room.room_code,
                    role: isHost ? "host" : "guest",
                    onStatus: (status, detail) => { setPeerStatus(status); setPeerDetail(detail ?? ""); },
                    onPing: setPing,
                    onData: (data) => {
                      const packet = data && typeof data === "object" ? data as Record<string, unknown> : null;
                      if (packet?.["type"] === "match-start" && !isHost &&
                          packet["roomCode"] === room.room_code &&
                          packet["hostUserId"] === room.host_user_id &&
                          packet["guestUserId"] === room.guest_user_id &&
                          typeof packet["matchId"] === "string" && Number.isSafeInteger(packet["seed"]) &&
                          typeof packet["hostFighterId"] === "string" && typeof packet["guestFighterId"] === "string") {
                        handedOffRef.current = true;
                        window.dispatchEvent(new CustomEvent("arena-online-start", { detail: {
                          matchId: String(packet["matchId"]), seed: Number(packet["seed"]), roomCode: room.room_code,
                          hostUserId: room.host_user_id, guestUserId: room.guest_user_id,
                          hostFighterId: String(packet["hostFighterId"]), guestFighterId: String(packet["guestFighterId"]),
                          peer,
                        } }));
                        return;
                      }
                      window.dispatchEvent(new CustomEvent("arena-online-packet", { detail: data }));
                    },
                  });
                  peerRef.current = peer;
                  void peer.connect().catch((error) => {
                    setPeerStatus("failed");
                    setPeerDetail(error instanceof Error ? error.message : "Não foi possível conectar.");
                  });
                }}
                className="preview-control mt-2 w-full disabled:opacity-50"
              >
                {peerStatus === "failed" || peerStatus === "disconnected" ? "Tentar novamente" : peerStatus === "connected" ? "Conectado" : "Testar conexão direta"}
              </button>
              {isHost && peerStatus === "connected" && (
                <button
                  type="button"
                  disabled={busy || !bothReady}
                  onClick={async () => {
                    const peer = peerRef.current;
                    if (!peer || peerStatus !== "connected") return;
                    setBusy(true);
                    setMessage("");
                    try {
                      const matchId = await beginOnlineMatch(room.room_code);
                      const seedBuffer = new Uint32Array(1);
                      crypto.getRandomValues(seedBuffer);
                      const seed = seedBuffer[0] ?? 1;
                      const startPacket = {
                        type: "match-start", matchId, seed, roomCode: room.room_code,
                        hostUserId: room.host_user_id, guestUserId: room.guest_user_id,
                        hostFighterId: room.host_fighter_id, guestFighterId: room.guest_fighter_id,
                      };
                      if (!peer.send(startPacket)) throw new Error("Não foi possível enviar o início da partida. Tente novamente.");
                      handedOffRef.current = true;
                      window.dispatchEvent(new CustomEvent("arena-online-start", { detail: {
                        matchId, seed, roomCode: room.room_code,
                        hostUserId: room.host_user_id, guestUserId: room.guest_user_id,
                        hostFighterId: room.host_fighter_id, guestFighterId: room.guest_fighter_id,
                        peer,
                      } }));
                    } catch (error) {
                      setMessage(error instanceof Error ? error.message : "Não foi possível iniciar a partida.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="mode-button mt-2 w-full px-3 py-3 font-display text-sm uppercase tracking-widest disabled:opacity-50"
                >
                  {busy ? "Iniciando..." : "Iniciar combate"}
                </button>
              )}
              {!isHost && peerStatus === "connected" && (
                <p className="mt-2 text-xs text-muted-foreground">Conexão pronta. Aguardando o anfitrião iniciar o combate...</p>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={busy || !bothJoined || !myFighter}
            onClick={() => void run(() => setOnlineReady(!myReady))}
            className="mode-button px-3 py-3 font-display text-sm uppercase tracking-widest disabled:opacity-50"
          >
            {busy ? "Salvando..." : myReady ? "Cancelar Pronto" : "Pronto"}
          </button>

          <p role="status" className="text-center text-xs text-muted-foreground">
            {!bothJoined
              ? "Envie o código para seu adversário entrar na sala."
              : bothReady
                ? "Os dois jogadores estão prontos! Conectem-se para iniciar o combate."
                : opponentReady
                  ? "Seu adversário está pronto. Escolha seu lutador e confirme."
                  : "Escolha seu lutador. Quando ambos confirmarem Pronto, a sala estará preparada."}
          </p>

          <button type="button" disabled={busy} onClick={() => void run(async () => { peerRef.current?.close(); peerRef.current = null; setPeerStatus(null); setPing(null); await leaveOnlineRoom(); setRoom(null); })} className="preview-control disabled:opacity-50">
            Sair da sala
          </button>
        </div>
      )}
      {message && <p role="status" className="text-xs text-muted-foreground">{message}</p>}
      <p className="text-center text-[11px] text-muted-foreground">A sala usa o Supabase para sinalização e WebRTC para sincronizar os comandos de combate diretamente entre os jogadores.</p>
    </div>
  );
}
