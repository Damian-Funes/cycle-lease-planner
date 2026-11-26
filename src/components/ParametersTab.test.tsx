import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ParametersTab from "./ParametersTab";
import { DEFAULT_PARAMS, SmartCycleParams, calcProjection } from "@/lib/smartcycle";

vi.mock("./EquipmentSelector", () => ({ default: () => null }));

function paramsBase(): SmartCycleParams {
  return {
    ...DEFAULT_PARAMS,
    valorProjeto: 1_000_000,
    entrada: 100_000,
    entradaOverride: 100_000,
    volumeMinAnualOverride: 30_000,
    tarifaF1: 5,
    tarifaF2: 2,
    reajuste: 0,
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

function renderTab(overrides: Partial<Parameters<typeof ParametersTab>[0]> = {}) {
  const params = paramsBase();
  const props: Parameters<typeof ParametersTab>[0] = {
    params,
    projection: calcProjection(params),
    onUpdate: vi.fn(),
    onItensChange: vi.fn(),
    onEntradaChange: vi.fn(),
    onEntradaReset: vi.fn(),
    onVolumeMinChange: vi.fn(),
    onVolumeMinReset: vi.fn(),
    ...overrides,
  };
  render(<ParametersTab {...props} />);
  return props;
}

describe("ParametersTab — overrides do admin", () => {
  it("envia a entrada digitada ao perder o foco e permite voltar ao calculado", () => {
    const props = renderTab();
    const input = screen.getByLabelText("Entrada (R$)");

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "80.000,00" } });
    fireEvent.blur(input);
    expect(props.onEntradaChange).toHaveBeenCalledWith(80_000);

    fireEvent.click(screen.getAllByRole("button", { name: "voltar ao calculado" })[0]);
    expect(props.onEntradaReset).toHaveBeenCalledOnce();
  });

  it("envia os sacos/ano digitados e permite voltar ao volume calculado", () => {
    const props = renderTab();
    const input = screen.getByLabelText("Fase 1 (sacos/ano)");

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "25.000" } });
    fireEvent.blur(input);
    expect(props.onVolumeMinChange).toHaveBeenCalledWith(25_000);

    fireEvent.click(screen.getAllByRole("button", { name: "voltar ao calculado" })[1]);
    expect(props.onVolumeMinReset).toHaveBeenCalledOnce();
  });
});
