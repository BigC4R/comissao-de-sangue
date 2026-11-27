import { createFileRoute } from "@tanstack/react-router";
import { GameCanvas } from "@/components/game/GameCanvas";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vendas do Além — jogo em pixel art" },
      { name: "description", content: "Acompanhe Jordan na abertura de Vendas do Além, um jogo em pixel art ambientado no calabouço dentro de uma estátua do Cristo." },
      { property: "og:title", content: "Vendas do Além — jogo em pixel art" },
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
