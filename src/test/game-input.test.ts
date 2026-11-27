import { afterEach, describe, expect, it } from "vitest";
import { Input } from "@/game/input";

afterEach(() => {
  Input.detach();
});

describe("Controles do jogo", () => {
  it("mantém a direção de toque ativa até soltar o botão", () => {
    Input.setVirtual("right", true);
    expect(Input.held("right")).toBe(true);

    Input.setVirtual("right", false);
    expect(Input.held("right")).toBe(false);
  });

  it("registra o botão de ação uma vez por toque", () => {
    Input.setVirtual("start", true);
    expect(Input.justPressed("start")).toBe(true);

    Input.endFrame();
    expect(Input.justPressed("start")).toBe(false);
    expect(Input.held("start")).toBe(true);
  });
});
