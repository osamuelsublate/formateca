/**
 * Geometria e movimento do anel, medidos na referência FOR-024 v1.1 (assets/app.js), em pixels do
 * "palco" de 1536 × 864 da referência. O palco é escalado para caber na tela (spec/visual.md, revisão 7).
 * As mesmas medidas, quando o CSS precisa delas, estão em tema/variaveis.css (--anel-*).
 */
export const ANEL = {
  /** Raio do anel e o ângulo entre um painel e o próximo (graus). */
  raio: 904,
  passo: 15,
  /** Folga extra que abre espaço para o painel da frente (graus). */
  folga: 1.5,
  /** Quantos painéis de cada lado da frente aparecem. */
  meiaJanela: 6,
  /** Quantos pixels de arrasto giram um painel. */
  pxPorPasso: 236,
  /** O painel da frente cresce 26% e sobe 14 px. */
  aumentoFrente: 0.26,
  subidaFrente: 14,
  /** Painel (largura × altura) e a moldura de vidro em volta do vídeo. */
  painelLargura: 212,
  painelAltura: 377,
  moldura: 5,
  /** Largura do palco da referência; altura que o anel ocupa com o reflexo; onde fica o centro. */
  palcoLargura: 1536,
  alturaCena: 560,
  centroY: 268,
  /** No celular e no tablet (menos de 1024 px), o painel ocupa esta fração da largura. */
  fracaoCelular: 0.5,
  larguraComputador: 1024,
  /** Mola que leva o anel ao painel mais perto; inércia do arrasto. */
  mola: 8.5,
  inercia: 0.22,
  maxInercia: 3,
  /** Parado por 5 s, o anel balança de leve. */
  esperaBalanco: 5000,
  balanco: 0.055,
  /** O ponto de vista acompanha o mouse. */
  olhoX: 52,
  olhoY: 22,
  /** Todos os painéis da roda carregam o player do Instagram (mostram a capa), a pedido da pessoa. */
  alcancePlayer: 6,
  /** O nome da frente fica a esta distância embaixo do painel, igual aos nomes dos painéis do lado
   * (--anel-perfil-distancia, no tamanho do palco). */
  distanciaNome: 13,
  /** Quando um vídeo toca, os outros painéis escurecem até 58%. */
  escurecer: 0.58,
  /** Entrada: o anel gira para dentro em 480 ms. */
  entradaMs: 480,
  /** Arrasto mínimo para contar como giro, e não como toque. */
  limiteToque: 5,
} as const

/**
 * Player do Instagram dentro do painel: o quadro é montado com 294 px de largura, em que a área do
 * vídeo é 4:5 (367,5 px de altura) e começa 54 px abaixo do topo (cabeçalho do Instagram); o rodapé
 * tem 154 px. Medido no player real em 18/12/2026.
 */
export const QUADRO_INSTAGRAM = {
  largura: 294,
  cabecalho: 54,
  rodape: 154,
} as const

export const modulo = (a: number, n: number) => ((a % n) + n) % n
export const limitar = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const suave = (t: number) => t * t * (3 - 2 * t)
