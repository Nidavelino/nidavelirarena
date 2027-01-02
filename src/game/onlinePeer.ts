import { getAccountAccessToken } from "./account";

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? "")
  .trim()
  .replace(/\/rest\/v1\/?$/i, "")
  .replace(/\/+$/, "");
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";
const STUN_SERVERS: RTCIceServer[] = [{ urls: "stun:stun.l.google.com:19302" }];
const HEARTBEAT_MS = 25_000;
const PING_MS = 1_000;
const MAX_BUFFERED_BYTES = 256 * 1024;

type Signal =
  | { kind: "offer"; sdp: RTCSessionDescriptionInit }
  | { kind: "answer"; sdp: RTCSessionDescriptionInit }
  | { kind: "candidate"; candidate: RTCIceCandidateInit }
  | { kind: "ready" };

type RealtimeEnvelope = { event?: string; payload?: Signal };
type RealtimeMessage = { topic?: string; event?: string; payload?: unknown; ref?: string };

export type PeerStatus = "connecting" | "connected" | "disconnected" | "failed";

export interface PeerLinkOptions {
  roomCode: string;
  role: "host" | "guest";
  onStatus: (status: PeerStatus, detail?: string) => void;
  onPing: (milliseconds: number) => void;
  onData: (data: unknown) => void;
}

/**
 * Supabase Realtime is used only for authenticated WebRTC signaling.
 * Actual gameplay packets travel directly between browsers over WebRTC.
 */
export class OnlinePeerLink {
  private socket: WebSocket | null = null;
  private peer: RTCPeerConnection | null = null;
  private dataChannel: RTCDataChannel | null = null;
  private heartbeatTimer = 0;
  private pingTimer = 0;
  private signalRef = 0;
  private joinRef = "";
  private joined = false;
  private offerCreated = false;
  private closed = false;
  private remoteDescriptionReady = false;
  private pendingCandidates: RTCIceCandidateInit[] = [];
  private readonly topic: string;

  constructor(private readonly options: PeerLinkOptions) {
    this.topic = `realtime:arena:${options.roomCode.toUpperCase()}`;
  }

  async connect(): Promise<void> {
    if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error("Supabase não está configurado.");
    if (typeof RTCPeerConnection === "undefined") throw new Error("Este navegador não oferece suporte ao WebRTC.");

    this.options.onStatus("connecting", "Autenticando a sala...");
    const token = await getAccountAccessToken();
    const wsUrl = new URL(SUPABASE_URL.replace(/^http/i, "ws") + "/realtime/v1/websocket");
    wsUrl.searchParams.set("apikey", SUPABASE_KEY);
    wsUrl.searchParams.set("vsn", "1.0.0");

    this.peer = new RTCPeerConnection({ iceServers: STUN_SERVERS });
    this.peer.onicecandidate = (event) => {
      if (event.candidate) void this.signal({ kind: "candidate", candidate: event.candidate.toJSON() });
    };
    this.peer.onconnectionstatechange = () => {
      const state = this.peer?.connectionState;
      if (state === "connected") this.options.onStatus("connected", "Conexão direta estabelecida.");
      else if (state === "failed") this.options.onStatus("failed", "Não foi possível atravessar o NAT desta rede.");
      else if (state === "disconnected") this.options.onStatus("disconnected", "Conexão instável; tentando recuperar...");
    };
    this.peer.ondatachannel = (event) => this.attachDataChannel(event.channel);

    if (this.options.role === "host") {
      // Combat commands must not be dropped or reordered. Keep the default reliable, ordered channel.
      const channel = this.peer.createDataChannel("arena-input");
      this.attachDataChannel(channel);
    }

    await new Promise<void>((resolve, reject) => {
      const socket = new WebSocket(wsUrl);
      this.socket = socket;
      const timeout = window.setTimeout(() => reject(new Error("Tempo esgotado ao conectar à sinalização.")), 12_000);
      socket.onopen = () => {
        const ref = String(++this.signalRef);
        this.joinRef = ref;
        socket.send(JSON.stringify({
          topic: this.topic,
          event: "phx_join",
          payload: {
            config: {
              broadcast: { ack: false, self: false },
              presence: { enabled: false, key: "" },
              private: true,
            },
            access_token: token,
          },
          ref,
          join_ref: ref,
        }));
      };
      socket.onmessage = (event) => {
        let message: RealtimeMessage;
        try { message = JSON.parse(String(event.data)) as RealtimeMessage; } catch { return; }
        if (!message || message.topic !== this.topic) return;
        if (message.event === "phx_reply") {
          const payload = message.payload as { status?: string; response?: { reason?: string } } | undefined;
          if (payload?.status === "ok" && !this.joined) {
            this.joined = true;
            window.clearTimeout(timeout);
            this.heartbeatTimer = window.setInterval(() => this.heartbeat(), HEARTBEAT_MS);
            resolve();
            if (this.options.role === "guest") {
              this.options.onStatus("connecting", "Aguardando oferta do anfitrião...");
              void this.signal({ kind: "ready" });
            }
          } else if (payload?.status === "error") {
            window.clearTimeout(timeout);
            reject(new Error(payload.response?.reason ?? "A sala recusou a conexão."));
          }
          return;
        }
        if (message.event === "broadcast") {
          const envelope = message.payload as RealtimeEnvelope | undefined;
          const signal = envelope?.payload;
          if (envelope?.event === "signal" && signal) void this.receiveSignal(signal);
        }
      };
      socket.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error("Falha na conexão de sinalização do Supabase."));
      };
      socket.onclose = () => {
        if (!this.closed) this.options.onStatus("disconnected", "A sinalização foi desconectada.");
      };
    });
  }

  private heartbeat(): void {
    if (this.socket?.readyState !== WebSocket.OPEN) return;
    const ref = String(++this.signalRef);
    this.socket.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref }));
  }

  private async signal(signal: Signal): Promise<void> {
    if (!this.joined || this.socket?.readyState !== WebSocket.OPEN) return;
    this.socket.send(JSON.stringify({
      topic: this.topic,
      event: "broadcast",
      payload: { type: "broadcast", event: "signal", payload: signal },
      ref: String(++this.signalRef),
      join_ref: this.joinRef,
    }));
  }

  private async createOffer(): Promise<void> {
    if (!this.peer) return;
    const offer = await this.peer.createOffer();
    await this.peer.setLocalDescription(offer);
    await this.signal({ kind: "offer", sdp: offer });
  }

  private async receiveSignal(signal: Signal): Promise<void> {
    const peer = this.peer;
    if (!peer || this.closed) return;
    try {
      if (signal.kind === "ready" && this.options.role === "host" && !this.offerCreated) {
        this.offerCreated = true;
        await this.createOffer();
      } else if (signal.kind === "offer" && this.options.role === "guest") {
        await peer.setRemoteDescription(signal.sdp);
        this.remoteDescriptionReady = true;
        await this.flushCandidates();
        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);
        await this.signal({ kind: "answer", sdp: answer });
      } else if (signal.kind === "answer" && this.options.role === "host" && !this.remoteDescriptionReady) {
        await peer.setRemoteDescription(signal.sdp);
        this.remoteDescriptionReady = true;
        await this.flushCandidates();
      } else if (signal.kind === "candidate") {
        if (this.remoteDescriptionReady) await peer.addIceCandidate(signal.candidate);
        else this.pendingCandidates.push(signal.candidate);
      }
    } catch (error) {
      this.options.onStatus("failed", error instanceof Error ? error.message : "Falha na negociação WebRTC.");
    }
  }

  private async flushCandidates(): Promise<void> {
    const peer = this.peer;
    if (!peer) return;
    const candidates = this.pendingCandidates.splice(0);
    for (const candidate of candidates) await peer.addIceCandidate(candidate);
  }

  private attachDataChannel(channel: RTCDataChannel): void {
    this.dataChannel = channel;
    channel.onopen = () => {
      this.options.onStatus("connected", "Canal direto pronto para dados da luta.");
      this.pingTimer = window.setInterval(() => {
        if (channel.readyState === "open") channel.send(JSON.stringify({ kind: "ping", sentAt: Date.now() }));
      }, PING_MS);
    };
    channel.onmessage = (event) => {
      let packet: { kind?: string; sentAt?: number; data?: unknown };
      try { packet = JSON.parse(String(event.data)) as typeof packet; } catch { return; }
      if (packet.kind === "ping" && typeof packet.sentAt === "number") {
        if (channel.readyState === "open") channel.send(JSON.stringify({ kind: "pong", sentAt: packet.sentAt }));
      } else if (packet.kind === "pong" && typeof packet.sentAt === "number") {
        this.options.onPing(Math.max(0, Date.now() - packet.sentAt));
      } else if (packet.kind === "data") {
        this.options.onData(packet.data);
      }
    };
    channel.onerror = () => this.options.onStatus("disconnected", "Erro no canal de dados.");
    channel.onclose = () => {
      if (!this.closed) this.options.onStatus("disconnected", "Canal de dados encerrado.");
    };
  }

  send(data: unknown): boolean {
    const channel = this.dataChannel;
    if (!channel || channel.readyState !== "open" || channel.bufferedAmount > MAX_BUFFERED_BYTES) return false;
    try {
      channel.send(JSON.stringify({ kind: "data", data }));
      return true;
    } catch {
      return false;
    }
  }

  close(): void {
    this.closed = true;
    window.clearInterval(this.heartbeatTimer);
    window.clearInterval(this.pingTimer);
    this.dataChannel?.close();
    this.peer?.close();
    this.socket?.close();
    this.dataChannel = null;
    this.peer = null;
    this.socket = null;
  }
}
