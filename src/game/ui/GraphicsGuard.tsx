import { Component, useState, type ReactNode } from "react";

/** True when this browser can open the WebGL2 context the game draws with. */
export function canDraw3d(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function Notice({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="menu-sky fixed inset-0 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center gap-8 px-6 py-10 text-center">
        <h1 className="title-ink font-display text-3xl font-semibold uppercase leading-tight text-primary">Gráficos 3D desligados</h1>
        <p className="text-sm text-muted-foreground">
          Este navegador não conseguiu abrir os gráficos 3D do jogo. Feche o navegador por completo e abra de novo. Se continuar, ligue a aceleração de hardware nas configurações do navegador.
        </p>
        <button type="button" onClick={onRetry} className="mode-button px-4 py-4 text-center font-display text-xl">
          Tentar de novo
        </button>
      </div>
    </div>
  );
}

class Boundary extends Component<{ children: ReactNode; onRetry: () => void }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    if (this.state.failed) return <Notice onRetry={this.props.onRetry} />;
    return this.props.children;
  }
}

/**
 * Shows a plain notice instead of a crash when the browser has 3D graphics
 * turned off, at start or while a canvas is being created.
 */
export function GraphicsGuard({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  const [ok, setOk] = useState(canDraw3d);
  const retry = () => {
    setOk(canDraw3d());
    setAttempt((n) => n + 1);
  };
  if (!ok) return <Notice onRetry={retry} />;
  return (
    <Boundary key={attempt} onRetry={retry}>
      {children}
    </Boundary>
  );
}
