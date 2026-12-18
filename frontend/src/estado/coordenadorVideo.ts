/**
 * Coordenador dos players do Instagram na lista (spec/arquitetura.md, "Vídeo do Instagram").
 *
 * * Um único ouvinte de mensagens da janela: aceita só origens do instagram.com, identifica o
 *   quadro pela origem da mensagem (event.source) e trata MOUNTED como pronto e MEASURE como altura.
 * * Fila de carregamento: no máximo 3 quadros carregando ao mesmo tempo, como o script oficial.
 * * Memória de alturas por formato, para a lista não pular ao descarregar e recarregar.
 * * Um vídeo por vez (onda 2.3): descobre em qual player a pessoa tocou pelo foco e recarrega
 *   o anterior, o que para o vídeo dele e o volta ao começo.
 */

type Ouvintes = {
  aoMontar: () => void
  aoMedir: (altura: number) => void
}

const ORIGEM_INSTAGRAM = /^https:\/\/([a-z0-9-]+\.)*instagram\.com$/
const MAXIMO_CARREGANDO = 5

const porJanela = new Map<Window, Ouvintes>()
let ouvindo = false

function aoReceberMensagem(evento: MessageEvent) {
  if (!ORIGEM_INSTAGRAM.test(evento.origin) || !evento.source) return
  const ouvintes = porJanela.get(evento.source as Window)
  if (!ouvintes) return
  let mensagem: unknown = evento.data
  if (typeof mensagem === 'string') {
    try {
      mensagem = JSON.parse(mensagem)
    } catch {
      return
    }
  }
  if (!mensagem || typeof mensagem !== 'object') return
  const { type, details } = mensagem as { type?: unknown; details?: { height?: unknown } }
  if (type === 'MOUNTED') ouvintes.aoMontar()
  if (type === 'MEASURE' && typeof details?.height === 'number' && details.height > 0) {
    ouvintes.aoMedir(Math.round(details.height))
  }
}

/** Liga o quadro às mensagens do Instagram; devolve a função que desliga. */
export function ouvirQuadro(quadro: HTMLIFrameElement, ouvintes: Ouvintes): () => void {
  if (!ouvindo) {
    window.addEventListener('message', aoReceberMensagem)
    ouvindo = true
  }
  const janela = quadro.contentWindow
  if (!janela) return () => {}
  porJanela.set(janela, ouvintes)
  return () => {
    if (porJanela.get(janela) === ouvintes) porJanela.delete(janela)
  }
}

// Fila de carregamento -------------------------------------------------------------------------

const carregando = new Set<symbol>()
const esperando: { vez: symbol; comecar: () => void; prioridade: number }[] = []

function chamarProximos() {
  while (carregando.size < MAXIMO_CARREGANDO && esperando.length > 0) {
    const proximo = esperando.shift()!
    carregando.add(proximo.vez)
    proximo.comecar()
  }
}

/**
 * Entra na fila para carregar um player. `comecar` é chamado quando houver vaga.
 * `prioridade` menor passa na frente (no anel: a distância até o painel da frente).
 * Devolve a função que libera a vaga (ou sai da fila): chamar quando o player montar, falhar ou sumir.
 */
export function pedirVez(comecar: () => void, prioridade = 0): () => void {
  const vez = Symbol('player')
  const posicao = esperando.findIndex((item) => item.prioridade > prioridade)
  esperando.splice(posicao < 0 ? esperando.length : posicao, 0, { vez, comecar, prioridade })
  chamarProximos()
  return () => {
    const naFila = esperando.findIndex((item) => item.vez === vez)
    if (naFila >= 0) esperando.splice(naFila, 1)
    if (carregando.delete(vez)) chamarProximos()
  }
}

// Memória de alturas ---------------------------------------------------------------------------

const alturas = new Map<number, number>()

export function alturaGuardada(formatoId: number): number | undefined {
  return alturas.get(formatoId)
}

export function guardarAltura(formatoId: number, altura: number): void {
  alturas.set(formatoId, altura)
}

// Um vídeo por vez (onda 2.3) ------------------------------------------------------------------

const recarregarPorQuadro = new Map<HTMLIFrameElement, () => void>()
let ativo: HTMLIFrameElement | null = null
let vigia: number | null = null
let ouvindoFoco = false

function conferirFoco() {
  const focado = document.activeElement
  if (!(focado instanceof HTMLIFrameElement) || !recarregarPorQuadro.has(focado)) return
  if (focado === ativo) return
  const anterior = ativo
  ativo = focado
  // O vídeo que tocava em outro cartão para e volta ao começo.
  if (anterior && recarregarPorQuadro.has(anterior)) recarregarPorQuadro.get(anterior)!()
}

function aoSairDaPagina() {
  // O foco vai para o quadro logo depois do blur da janela.
  window.setTimeout(conferirFoco, 0)
  // Enquanto o foco estiver dentro de um player, a janela não recebe eventos: confere a cada meio segundo,
  // para pegar a troca direta de um player para outro.
  if (vigia === null) {
    vigia = window.setInterval(() => {
      if (document.hasFocus() && !(document.activeElement instanceof HTMLIFrameElement)) {
        window.clearInterval(vigia!)
        vigia = null
        return
      }
      conferirFoco()
    }, 500)
  }
}

/** Registra o player para o "um vídeo por vez"; devolve a função que tira o registro. */
export function registrarPlayer(quadro: HTMLIFrameElement, recarregar: () => void): () => void {
  if (!ouvindoFoco) {
    window.addEventListener('blur', aoSairDaPagina)
    ouvindoFoco = true
  }
  recarregarPorQuadro.set(quadro, recarregar)
  return () => {
    recarregarPorQuadro.delete(quadro)
    if (ativo === quadro) ativo = null
  }
}

/** Reforço: o player ativo que sai inteiro da tela é recarregado (o som para). */
export function saiuDaTela(quadro: HTMLIFrameElement): void {
  if (quadro !== ativo) return
  ativo = null
  recarregarPorQuadro.get(quadro)?.()
}
