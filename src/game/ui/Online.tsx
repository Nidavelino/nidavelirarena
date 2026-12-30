import { useEffect, useState } from "react";
import { useAccount } from "../account";
import { createOnlineRoom, getOnlineRoom, joinOnlineRoom, leaveOnlineRoom, type OnlineRoom } from "../online";

export function OnlinePanel() {
  const account = useAccount();
  const [room, setRoom] = useState<OnlineRoom | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!room) return;
    let active = true;
    const refresh = async () => {
      try {
        const current = await getOnlineRoom(room.room_code);
        if (active) {
          if (current) setRoom(current);
          else {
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
      <div className="setting-row flex flex-col gap-2 p-4 text-center">
        <p className="font-display text-lg text-primary">Entre na sua conta</p>
        <p className="text-sm text-muted-foreground">O Online usa sua conta da Arena para identificar os jogadores e proteger as salas.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {!room ? (
        <>
          <div className="setting-row flex flex-col gap-2 p-4">
            <p className="font-display text-lg text-primary">Criar uma sala</p>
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
        <div className="setting-row flex flex-col gap-3 p-4 text-center">
          <p className="font-display text-sm uppercase tracking-widest text-muted-foreground">Código da sala</p>
          <p className="font-display text-4xl tracking-[0.25em] text-primary">{room.room_code}</p>
          <button type="button" onClick={() => void navigator.clipboard?.writeText(room.room_code)} className="preview-control">Copiar código</button>
          <div className="border-t border-border pt-3 text-left text-sm">
            <p className="text-foreground">Anfitrião: <strong>{room.host_username}</strong></p>
            <p className="mt-1 text-foreground">Adversário: <strong>{room.guest_username ?? "Aguardando jogador..."}</strong></p>
          </div>
          <p role="status" className="text-xs text-muted-foreground">
            {room.status === "ready" ? "Os dois jogadores estão na sala. A próxima etapa será a seleção dos lutadores." : "Sala aberta. Envie o código para o outro jogador."}
          </p>
          <button type="button" disabled={busy} onClick={() => void run(async () => { await leaveOnlineRoom(); setRoom(null); })} className="preview-control disabled:opacity-50">
            Sair da sala
          </button>
        </div>
      )}
      {message && <p role="status" className="text-xs text-muted-foreground">{message}</p>}
      <p className="text-center text-[11px] text-muted-foreground">As salas atualizam automaticamente. A luta online e a sincronização do combate serão ativadas na próxima etapa.</p>
    </div>
  );
}
