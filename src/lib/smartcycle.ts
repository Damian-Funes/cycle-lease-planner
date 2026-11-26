import { ItemProjeto, calcEntrada } from "./equipamentos";

export interface SmartCycleParams {
  clientName: string;
  valorProjeto: number;
  entrada: number;
  entradaOverride?: number | null;
  volumeMinAnualOverride?: number | null;
  pesoPorSaco: number;
  volumeMinF2Pct: number;
  tarifaF1: number;
  tarifaF2: number;
  tarifaExcedente: number;
  reajuste: number;
  status: string;
  observacoes: string;
  itensProjeto: ItemProjeto[];
  contatoNome: string;
  clienteEndereco: string;
  clienteTelefone: string;
  clienteCnpj: string;
  clienteEmail: string;
  validadeDias: number;
  localEntrega: string;
  numeroProposta: string;
  organizacao_id?: string | null;
  pessoa_contato_id?: string | null;
  oportunidade_id?: string | null;
  dados_congelados?: boolean;
}

export interface YearProjection {
  ano: number;
  fase: 1 | 2;
  precoSaco: number;
  volumeMinimo: number;
  mensalidade: number;
  receitaAnual: number;
}

export const DEFAULT_PARAMS: SmartCycleParams = {
  clientName: "",
  valorProjeto: 0,
  entrada: 0,
  entradaOverride: null,
  volumeMinAnualOverride: null,
  pesoPorSaco: 40,
  volumeMinF2Pct: 50,
  tarifaF1: 5.0,
  tarifaF2: 2.0,
  tarifaExcedente: 2.0,
  reajuste: 5.5,
  status: "rascunho",
  observacoes: "",
  itensProjeto: [],
  contatoNome: "",
  clienteEndereco: "",
  clienteTelefone: "",
  clienteCnpj: "",
  clienteEmail: "",
  validadeDias: 10,
  localEntrega: "",
  numeroProposta: "",
  organizacao_id: null,
  pessoa_contato_id: null,
  oportunidade_id: null,
  dados_congelados: false,
};

export function calcSomaFatores(reajuste: number, anos: number = 5): number {
  let soma = 0;
  for (let i = 0; i < anos; i++) {
    soma += Math.pow(1 + reajuste / 100, i);
  }
  return soma;
}

export function calcDivida(p: SmartCycleParams): number {
  return p.valorProjeto - p.entrada;
}

export const VOLUME_MINIMO_PISO = 40000;
export const MARGEM_SACOS_LS = 15000;

export function calcVolumeMinimoAnualCalculado(p: SmartCycleParams): number {
  const divida = calcDivida(p);
  const somaFatores = calcSomaFatores(p.reajuste, 5);
  if (p.tarifaF1 <= 0 || somaFatores <= 0) return 0;
  const calculado = Math.ceil(divida / (p.tarifaF1 * somaFatores)) + MARGEM_SACOS_LS;
  return Math.max(calculado, VOLUME_MINIMO_PISO);
}

export function calcVolumeMinimoAnual(p: SmartCycleParams): number {
  return p.volumeMinAnualOverride ?? calcVolumeMinimoAnualCalculado(p);
}

export function calcCoberturaDivida5Anos(p: SmartCycleParams, projection: YearProjection[] = calcProjection(p)): number {
  const divida = calcDivida(p);
  if (divida <= 0) return 0;
  const receitaF1 = projection
    .filter((r) => r.fase === 1)
    .reduce((s, r) => s + r.receitaAnual, 0);
  return (receitaF1 / divida) * 100;
}

/**
 * As propostas já gravam a entrada e o volume efetivos. A diferença para os
 * valores calculados permite restaurar os overrides sem alterar o banco.
 */
export function restaurarOverridesProposta(
  params: SmartCycleParams,
  entradaSalva: number,
  volumeMinimoSalvo: number | null | undefined,
): SmartCycleParams {
  const entradaCalculada = calcEntrada(params.itensProjeto);
  const entradaOverride = Math.abs(entradaSalva - entradaCalculada) > 0.005 ? entradaSalva : null;
  const comEntrada = { ...params, entrada: entradaSalva, entradaOverride };
  const volumeCalculado = calcVolumeMinimoAnualCalculado(comEntrada);
  const volumeMinAnualOverride = volumeMinimoSalvo != null
    && Number.isFinite(volumeMinimoSalvo)
    && volumeMinimoSalvo !== volumeCalculado
    ? volumeMinimoSalvo
    : null;

  return { ...comEntrada, volumeMinAnualOverride };
}

export function calcProjection(p: SmartCycleParams): YearProjection[] {
  const volumeMinAnual = calcVolumeMinimoAnual(p);
  const rows: YearProjection[] = [];
  for (let ano = 1; ano <= 10; ano++) {
    const fase: 1 | 2 = ano <= 5 ? 1 : 2;
    const tarifa = fase === 1 ? p.tarifaF1 : p.tarifaF2;
    const exponent = fase === 1 ? ano - 1 : ano - 6;
    const precoSaco = tarifa * Math.pow(1 + p.reajuste / 100, exponent);
    const volumeMinimo = fase === 1 ? volumeMinAnual : Math.round(volumeMinAnual * (p.volumeMinF2Pct / 100));
    const receitaMinimo = volumeMinimo * precoSaco;
    const mensalidade = receitaMinimo / 12;
    const receitaAnual = receitaMinimo;
    rows.push({ ano, fase, precoSaco, volumeMinimo, mensalidade, receitaAnual });
  }
  return rows;
}

export function formatBRL(value: number | undefined | null): string {
  return (value ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatNumber(value: number | undefined | null): string {
  return (value ?? 0).toLocaleString("pt-BR");
}
