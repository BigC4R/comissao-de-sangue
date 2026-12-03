import { createFileRoute } from "@tanstack/react-router";
import { GameCanvas } from "@/components/game/GameCanvas";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Comissão de Sangue — jogo em pixel art" },
      { name: "description", content: "Acompanhe Jordan no calabouço dentro da estátua do Cristo, em Comissão de Sangue, um jogo em pixel art." },
      { property: "og:title", content: "Comissão de Sangue — jogo em pixel art" },
      { property: "og:description", content: "A abertura de Jordan no calabouço dentro de uma estátua do Cristo, em pixel art." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="game-stage">
      <GameCanvas />
    </main>
  );
}