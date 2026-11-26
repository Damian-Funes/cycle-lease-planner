import { describe, expect, it } from "vitest";
import {
  DEFAULT_PARAMS,
  SmartCycleParams,
  calcCoberturaDivida5Anos,
  calcDivida,
  calcProjection,
  calcVolumeMinimoAnual,
  calcVolumeMinimoAnualCalculado,
  restaurarOverridesProposta,
} from "./smartcycle";

function paramsBase(): SmartCycleParams {
  return {
    ...DEFAULT_PARAMS,
    valorProjeto: 1_000_000,
    entrada: 100_000,
    tarifaF1: 5,
    tarifaF2: 2,
    reajuste: 0,
    volumeMinF2Pct: 50,
    itensProjeto: [{
      equipamento_id: "eq-1",
      codigo: "EQ-1",
      descricao: "Equipamento teste",
      valor_custo: 100_000,
      valor_venda: 1_000_000,
      quantidade: 1,
      subtotal: 100_000,
    }],
  };
}

describe("SmartCycle — entrada editável", () => {
  it("mantém o cálculo antigo quando não há override", () => {
    const p = paramsBase();
    expect(calcDivida(p)).toBe(900_000);
    expect(calcVolumeMinimoAnualCalculado(p)).toBe(51_000);
    expect(calcVolumeMinimoAnual(p)).toBe(51_000);
  });

  it("usa a entrada digitada na dívida, no volume e em toda a projeção", () => {
    const p = { ...paramsBase(), entrada: 120_000, entradaOverride: 120_000 };
    const projection = calcProjection(p);

    expect(calcDivida(p)).toBe(880_000);
    expect(calcVolumeMinimoAnualCalculado(p)).toBe(50_200);
    expect(projection[0].volumeMinimo).toBe(50_200);
    expect(projection[0].mensalidade).toBeCloseTo(20_916.6667, 4);
    expect(120_000 + projection.reduce((s, r) => s + r.receitaAnual, 0)).toBe(1_626_000);
  });
});

describe("SmartCycle — sacos tratados por ano editáveis", () => {
  it("usa o volume digitado nas duas fases e nas mensalidades", () => {
    const p = { ...paramsBase(), volumeMinAnualOverride: 30_000 };
    const projection = calcProjection(p);

    expect(calcVolumeMinimoAnual(p)).toBe(30_000);
    expect(calcVolumeMinimoAnualCalculado(p)).toBe(51_000);
    expect(projection.slice(0, 5).every((r) => r.volumeMinimo === 30_000)).toBe(true);
    expect(projection.slice(5).every((r) => r.volumeMinimo === 15_000)).toBe(true);
    expect(projection[0].mensalidade).toBe(12_500);
    expect(projection[5].mensalidade).toBe(2_500);
    expect(100_000 + projection.reduce((s, r) => s + r.receitaAnual, 0)).toBe(1_000_000);
  });

  it("informa a cobertura real quando o volume digitado não quita a dívida em 5 anos", () => {
    const p = { ...paramsBase(), volumeMinAnualOverride: 30_000 };
    expect(calcCoberturaDivida5Anos(p)).toBeCloseTo(83.3333, 4);
  });
});

describe("SmartCycle — persistência dos overrides nos campos atuais", () => {
  it("abre uma proposta antiga sem transformar valores calculados em overrides", () => {
    const restaurado = restaurarOverridesProposta(paramsBase(), 100_000, 51_000);
    expect(restaurado.entradaOverride).toBeNull();
    expect(restaurado.volumeMinAnualOverride).toBeNull();
    expect(calcVolumeMinimoAnual(restaurado)).toBe(51_000);
  });

  it("restaura somente a entrada manual e recalcula o volume salvo sem override", () => {
    const restaurado = restaurarOverridesProposta(paramsBase(), 120_000, 50_200);
    expect(restaurado.entradaOverride).toBe(120_000);
    expect(restaurado.volumeMinAnualOverride).toBeNull();
    expect(calcVolumeMinimoAnual(restaurado)).toBe(50_200);
  });

  it("restaura somente o volume manual", () => {
    const restaurado = restaurarOverridesProposta(paramsBase(), 100_000, 30_000);
    expect(restaurado.entradaOverride).toBeNull();
    expect(restaurado.volumeMinAnualOverride).toBe(30_000);
    expect(calcProjection(restaurado)[0].volumeMinimo).toBe(30_000);
  });

  it("restaura os dois overrides juntos", () => {
    const restaurado = restaurarOverridesProposta(paramsBase(), 120_000, 30_000);
    expect(restaurado.entradaOverride).toBe(120_000);
    expect(restaurado.volumeMinAnualOverride).toBe(30_000);
    expect(calcDivida(restaurado)).toBe(880_000);
    expect(calcProjection(restaurado)[0].volumeMinimo).toBe(30_000);
  });
});
