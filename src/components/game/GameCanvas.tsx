import { useEffect, useRef } from "react";

export function GameCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let game: { stop(): void } | undefined;
    let cancelled = false;
    // Carrega o motor só no navegador e espera a fonte pixelada
    (async () => {
      const [{ Game }, { TitleScene }] = await Promise.all([
        import("@/game/engine"), import("@/game/scenes/TitleScene"),
      ]);
      await document.fonts.load('16px "Press Start 2P"').catch(() => {});
      if (cancelled || !ref.current) return;
      const g = new Game(ref.current, new TitleScene());
      g.start(); game = g;
    })();
    return () => { cancelled = true; game?.stop(); };
  }, []);
  return <canvas ref={ref} className="game-canvas" aria-label="Jogo Vendas do Além" />;
}
