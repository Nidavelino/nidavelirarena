import { createFileRoute } from "@tanstack/react-router";
import { Game } from "../game/Game";

const TITLE = "Arena de Aurin: luta 3D no navegador";
const DESCRIPTION = "Escolha entre nove lutadores e lute contra o bot em uma arena 3D de bonecos de blocos. Roda no PC e no celular.";

// The game draws with WebGL, so this route never renders on the server.
export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Game,
});
