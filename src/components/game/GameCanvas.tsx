import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { GAME_H, GAME_W } from "@/game/config";
import type { GameAction } from "@/game/input";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/game/settings";

type InputController = typeof import("@/game/input").Input;
type VirtualInput = (action: GameAction, active: boolean) => void;

type TouchButtonProps = {
  action: GameAction;
  label: string;
  className: string;
  children: ReactNode;
  onVirtualInput: VirtualInput;
};

function TouchButton({ action, label, className, children, onVirtualInput }: TouchButtonProps) {
  const activePointer = useRef<number | null>(null);

  const release = (event: PointerEvent<HTMLButtonElement>) => {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    onVirtualInput(action, false);
  };

  return (
    <Button
      type="button"
      className={className}
      aria-label={label}
      onPointerDown={(event) => {
        if (activePointer.current !== null || (event.pointerType === "mouse" && event.button !== 0)) return;
        event.preventDefault();
        activePointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        onVirtualInput(action, true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      {children}
    </Button>
  );
}

function TouchControls({ onVirtualInput }: { onVirtualInput: VirtualInput }) {
  return (
    <div className="touch-controls" onContextMenu={(event) => event.preventDefault()}>
      <div className="touch-dpad" aria-label="Direcional">
        <TouchButton action="up" label="Mover para cima" className="touch-button touch-up" onVirtualInput={onVirtualInput}>
          <span aria-hidden="true">▲</span>
        </TouchButton>
        <TouchButton action="left" label="Mover para a esquerda" className="touch-button touch-left" onVirtualInput={onVirtualInput}>
          <span aria-hidden="true">◀</span>
        </TouchButton>
        <span className="touch-dpad-center" aria-hidden="true" />
        <TouchButton action="right" label="Mover para a direita" className="touch-button touch-right" onVirtualInput={onVirtualInput}>
          <span aria-hidden="true">▶</span>
        </TouchButton>
        <TouchButton action="down" label="Mover para baixo" className="touch-button touch-down" onVirtualInput={onVirtualInput}>
          <span aria-hidden="true">▼</span>
        </TouchButton>
      </div>
      <TouchButton action="back" label="Voltar ou abrir menu" className="touch-button touch-back" onVirtualInput={onVirtualInput}>
        MENU
      </TouchButton>
      <TouchButton action="start" label="Ação" className="touch-button touch-action" onVirtualInput={onVirtualInput}>
        A
      </TouchButton>
      <TouchButton action="phone" label="Abrir celular" className="touch-button touch-phone" onVirtualInput={onVirtualInput}>
        TEL
      </TouchButton>
      <TouchButton action="inventory" label="Abrir mochila" className="touch-button touch-inventory" onVirtualInput={onVirtualInput}>
        MOCH
      </TouchButton>
    </div>
  );
}

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<InputController | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: GAME_W, height: GAME_H });
  const [settings, setGameSettings] = useState(getSettings());

  useEffect(() => {
    const refresh = () => setGameSettings({ ...getSettings(), bindings: { ...getSettings().bindings } });
    window.addEventListener("game-settings-changed", refresh);
    return () => window.removeEventListener("game-settings-changed", refresh);
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    const resize = () => {
      // clientWidth/clientHeight permanecem no eixo lógico do jogo mesmo com o palco girado.
      const width = view.clientWidth;
      const height = view.clientHeight;
      if (width <= 0 || height <= 0) return;
      // Reserva a borda do canvas dentro da tela e mantém o jogo grande em celulares.
      const fit = Math.min(Math.max(1, width - 8) / GAME_W, Math.max(1, height - 8) / GAME_H);
      // Mantém escala inteira quando há espaço; em telas menores usa escala fracionada para preencher melhor.
      const scale = settings.integerScale && fit >= 3 ? Math.floor(fit) : fit;
      const next = { width: GAME_W * scale, height: GAME_H * scale };
      setCanvasSize((current) =>
        current.width === next.width && current.height === next.height ? current : next,
      );
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(view);
    window.visualViewport?.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.visualViewport?.removeEventListener("resize", resize);
    };
  }, [settings.integerScale]);

  useEffect(() => {
    let game: { stop(): void } | undefined;
    let cancelled = false;
    // Carrega o motor só no navegador e espera a fonte pixelada.
    (async () => {
      const [{ Game }, { MainMenuScene }, { Input }] = await Promise.all([
        import("@/game/engine"),
        import("@/game/scenes/MainMenuScene"),
        import("@/game/input"),
      ]);
      await document.fonts.load('16px "Press Start 2P"').catch(() => {});
      if (cancelled || !canvasRef.current) return;
      inputRef.current = Input;
      const instance = new Game(canvasRef.current, new MainMenuScene());
      instance.start();
      game = instance;
    })();
    return () => {
      cancelled = true;
      inputRef.current?.clearVirtual();
      inputRef.current = null;
      game?.stop();
    };
  }, []);

  const onVirtualInput = useCallback<VirtualInput>((action, active) => {
    inputRef.current?.setVirtual(action, active);
  }, []);

  return (
    <>
      <div className="game-view" ref={viewRef}>
        <div className={`game-frame${settings.scanlines ? " game-frame-scanlines" : ""}`}>
        <canvas
          ref={canvasRef}
          className="game-canvas"
          style={{ width: canvasSize.width, height: canvasSize.height, imageRendering: settings.textureFilter === "pixelado" ? "pixelated" : "auto" }}
          aria-label="Jogo Comissão de Sangue"
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            event.preventDefault();
            const canvas = event.currentTarget;
            const rect = canvas.getBoundingClientRect();
            const border = getComputedStyle(canvas);
            const borderLeft = Number.parseFloat(border.borderLeftWidth) || 0;
            const borderRight = Number.parseFloat(border.borderRightWidth) || 0;
            const borderTop = Number.parseFloat(border.borderTopWidth) || 0;
            const borderBottom = Number.parseFloat(border.borderBottomWidth) || 0;
            const rotated = window.matchMedia("(orientation: portrait) and (pointer: coarse)").matches;
            const width = rotated
              ? rect.height - borderLeft - borderRight
              : rect.width - borderLeft - borderRight;
            const height = rotated
              ? rect.width - borderTop - borderBottom
              : rect.height - borderTop - borderBottom;
            const x = rotated
              ? rect.height - (event.clientY - rect.top) - borderLeft
              : event.clientX - rect.left - borderLeft;
            const y = rotated
              ? event.clientX - rect.left - borderTop
              : event.clientY - rect.top - borderTop;
            if (x < 0 || y < 0 || x > width || y > height) return;
            inputRef.current?.setPointer((x / width) * GAME_W, (y / height) * GAME_H);
            onVirtualInput("start", true);
            onVirtualInput("start", false);
          }}
        />
        </div>
      </div>
      <TouchControls onVirtualInput={onVirtualInput} />
    </>
  );
}
