import { createFileRoute } from "@tanstack/react-router";
import { GameCanvas } from "@/components/game/GameCanvas";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vendas do Além — jogo em pixel art" },
      { name: "description", content: "Vendas do Além: um jogo 2D em pixel art no navegador. Venda para fantasmas!" },
      { property: "og:title", content: "Vendas do Além — jogo em pixel art" },
      { property: "og:description", content: "Um jogo 2D em pixel art no navegador. Venda para fantasmas!" },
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
      <p className="game-hint">Setas ou WASD para mover · Enter para começar · Esc para menu</p>
    </main>
  );
}
