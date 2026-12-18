import { IconBrandInstagram, IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type WheelEvent,
} from 'react'

import type { Formato } from '../../api/formatos'
import { BotaoColecao } from '../BotaoColecao/BotaoColecao'
import { MenuMaisOpcoes } from '../MenuMaisOpcoes/MenuMaisOpcoes'
import { SeloFacilidade } from '../SeloFacilidade/SeloFacilidade'
import { ANEL, limitar, modulo, suave } from './geometria'
import { PainelAnel, type ModoPainel } from './PainelAnel'
import { contagemAnel, dataCurta, primeiroNome } from './textos'
import estilos from './AnelFormatos.module.css'

type Props = {
  formatos: Formato[]
  /** Formato que acabou de ser mandado ou editado: o anel gira até ele e o painel brilha. */
  destaque?: number | null
  /** Formatos saindo da lista (apagado, tirado da coleção): o painel some em 200 ms. */
  saindo?: ReadonlySet<number>
  aoAlternarColecao: (formato: Formato) => void
  aoEditar: (formato: Formato) => void
  aoApagar: (formato: Formato) => void
  /** Em cima do anel: a fila de filtro por facilidade (revisões 8 e 9). */
  cabecalho?: ReactNode
}

type Arrasto = { x0: number; pos0: number; andou: number; x: number; t: number; v: number; alvo: number | null }

const REDUZIR_MOVIMENTO = '(prefers-reduced-motion: reduce)'

/** Quais posições do anel têm painel, com a frente em `centro` (como a referência: no máximo 13). */
function janela(centro: number, n: number): number[] {
  if (n === 0) return []
  if (n >= 2 * ANEL.meiaJanela + 1) {
    const indices: number[] = []
    for (let i = centro - ANEL.meiaJanela; i <= centro + ANEL.meiaJanela; i++) indices.push(i)
    return indices
  }
  // Poucos formatos: cada um aparece uma vez; com número par, o que sobra fica à direita.
  const esquerda = Math.floor((n - 1) / 2)
  const indices: number[] = []
  for (let i = centro - esquerda; i < centro - esquerda + n; i++) indices.push(i)
  return indices
}

/**
 * O anel de vídeos da referência FOR-024 v1.1 (spec/visual.md, revisão 7), com os formatos do app:
 * painéis em pé num anel 3D, o da frente maior, girando por arrasto (com inércia), rodinha, setas,
 * botões ou toque num painel do lado. Em cima, o filtro por facilidade; embaixo do painel da frente,
 * o nome, a facilidade, os três pontinhos, a contagem, "Guardar" e "Ver no Instagram" (revisão 8).
 */
export function AnelFormatos({
  formatos,
  destaque = null,
  saindo,
  aoAlternarColecao,
  aoEditar,
  aoApagar,
  cabecalho,
}: Props) {
  const idNome = useId()
  const cena = useRef<HTMLDivElement>(null)
  const vista = useRef<HTMLDivElement>(null)
  const anel = useRef<HTMLDivElement>(null)

  const n = formatos.length
  const nRef = useRef(n)
  nRef.current = n

  // Posição contínua do anel (em painéis) e para onde ele vai; o React só ouve a frente arredondada.
  const pos = useRef(0)
  const alvo = useRef(0)
  const arrasto = useRef<Arrasto | null>(null)
  const ultimaAcao = useRef(performance.now())
  const [centro, setCentro] = useState(0)
  const centroRef = useRef(0)
  const [escala, setEscala] = useState<{ k: number; centroY: number }>({ k: 1, centroY: ANEL.centroY })
  const escalaRef = useRef(escala)
  escalaRef.current = escala
  // O nome da frente sobe até ficar logo embaixo do painel (pedido da pessoa em 18/12/2026).
  const info = useRef<HTMLDivElement>(null)

  const frente = n ? modulo(centro, n) : -1
  const formatoFrente = n ? formatos[frente] : undefined

  const mexeu = () => {
    ultimaAcao.current = performance.now()
  }

  const girar = useCallback((passos: number) => {
    alvo.current = Math.round(alvo.current) + passos
    mexeu()
  }, [])

  // Escala o palco da referência para caber na cena (no celular, o painel fica maior).
  useLayoutEffect(() => {
    const elemento = cena.current
    if (!elemento) return
    const medir = () => {
      const largura = elemento.clientWidth
      const altura = elemento.clientHeight
      const pelaLargura =
        largura < ANEL.larguraComputador ? (largura * ANEL.fracaoCelular) / ANEL.painelLargura : largura / ANEL.palcoLargura
      const k = Math.max(0.1, Math.min(pelaLargura, altura / ANEL.alturaCena))
      setEscala({ k, centroY: ANEL.centroY * k })
    }
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(elemento)
    return () => observador.disconnect()
  }, [])

  // Depois de mandar ou editar: gira pelo caminho mais curto até o formato.
  useEffect(() => {
    if (destaque === null || n === 0) return
    const indice = formatos.findIndex((f) => f.id === destaque)
    if (indice < 0) return
    const atual = Math.round(alvo.current)
    const delta = modulo(indice - modulo(atual, n) + Math.floor(n / 2), n) - Math.floor(n / 2)
    alvo.current = atual + delta
    mexeu()
  }, [destaque, formatos, n])

  // O quadro: a cada pintura, posiciona cada painel no anel (como o app.js da referência).
  useEffect(() => {
    const reduzir = window.matchMedia(REDUZIR_MOVIMENTO)
    let antes = performance.now()
    const inicio = antes
    let escuro = 0
    let olho = { x: 0, y: 0 }
    let alvoOlho = { x: 0, y: 0 }
    const sumico = new WeakMap<Element, number>()
    let pedido = 0
    let subidaNome = 0

    const aoMoverMouse = (evento: globalThis.PointerEvent) => {
      alvoOlho = { x: (evento.clientX / window.innerWidth - 0.5) * 2, y: (evento.clientY / window.innerHeight - 0.5) * 2 }
    }
    window.addEventListener('pointermove', aoMoverMouse)

    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - antes) / 1000)
      antes = agora
      const parado = reduzir.matches

      // Entrada: o anel gira para dentro e aparece.
      const q = parado ? 1 : limitar((agora - inicio) / ANEL.entradaMs, 0, 1)
      const e = 1 - Math.pow(1 - q, 3)
      const giro = -1.5 * (1 - e)
      const alfa = e

      if (!arrasto.current) {
        pos.current = parado ? alvo.current : pos.current + (alvo.current - pos.current) * (1 - Math.exp(-dt * ANEL.mola))
      }

      const total = nRef.current
      const ativo = document.activeElement
      const tocando = ativo instanceof HTMLIFrameElement && !!anel.current?.contains(ativo)
      if (tocando) mexeu()
      const semMexer = agora - ultimaAcao.current
      const balanco =
        !parado && !arrasto.current && semMexer > ANEL.esperaBalanco
          ? Math.sin((semMexer - ANEL.esperaBalanco) / 1500) *
            ANEL.balanco *
            Math.min(1, (semMexer - ANEL.esperaBalanco) / 2000)
          : 0
      const posV = pos.current + balanco + giro

      const novoCentro = Math.round(pos.current)
      if (novoCentro !== centroRef.current) {
        centroRef.current = novoCentro
        setCentro(novoCentro)
      }

      const grande = total >= 2 * ANEL.meiaJanela + 1
      const meia = grande ? ANEL.meiaJanela : total / 2
      const desvio = grande || total % 2 ? 0 : 0.5
      const borda = grande ? 0.9 : 0.5
      escuro += ((tocando ? 1 : 0) - escuro) * (1 - Math.exp(-dt * 6))

      const paineis = anel.current?.querySelectorAll<HTMLElement>('[data-i]') ?? []
      for (const el of paineis) {
        const i = Number(el.dataset.i)
        const o = i - posV
        const ao = Math.abs(o)
        const f = suave(limitar(1 - ao, 0, 1))
        const ang = o * ANEL.passo + ANEL.folga * Math.tanh(o * 1.7)
        const aumento = 1 + ANEL.aumentoFrente * f
        const saindoAgora = el.dataset.saindo === '1' ? 0 : 1
        const s = (sumico.get(el) ?? 1) + (saindoAgora - (sumico.get(el) ?? 1)) * (1 - Math.exp(-dt * 18))
        sumico.set(el, s)
        const some = limitar(Math.min(o + meia - desvio, meia + desvio - o) / borda, 0, 1) * alfa * s
        const brilho = (1 - 0.055 * Math.min(ao, 6)) * (1 - escuro * ANEL.escurecer * (1 - f))
        el.style.transform = `rotateY(${ang.toFixed(3)}deg) translateZ(${ANEL.raio}px) translateY(${(-ANEL.subidaFrente * f).toFixed(2)}px) scale(${aumento.toFixed(4)})`
        el.style.opacity = some.toFixed(3)
        el.style.filter = `brightness(${brilho.toFixed(3)})`
        el.style.setProperty('--o', o.toFixed(3))
        el.style.setProperty('--r', (1 - 0.55 * f).toFixed(3))
        el.style.setProperty(
          '--perfil',
          (limitar((ao - 0.55) / 0.3, 0, 1) * limitar((2.7 - ao) / 0.5, 0, 1)).toFixed(3),
        )
        el.style.visibility = some < 0.01 ? 'hidden' : 'visible'
      }

      // O nome da frente fica logo embaixo do painel, na mesma distância dos nomes dos painéis do lado.
      const quadroFrente = anel.current?.querySelector(`[data-i="${centroRef.current}"]`)?.firstElementChild
      if (info.current && quadroFrente) {
        const fundoPainel = quadroFrente.getBoundingClientRect().bottom
        const topoSemSubir = info.current.getBoundingClientRect().top - subidaNome
        const alvo = Math.min(0, fundoPainel + ANEL.distanciaNome * escalaRef.current.k - topoSemSubir)
        if (Math.abs(alvo - subidaNome) > 0.5) {
          subidaNome = alvo
          info.current.style.transform = `translateY(${alvo.toFixed(1)}px)`
        }
      }

      // O ponto de vista acompanha o mouse: o anel ganha profundidade.
      if (!parado) {
        olho = {
          x: olho.x + (alvoOlho.x - olho.x) * (1 - Math.exp(-dt * 4)),
          y: olho.y + (alvoOlho.y - olho.y) * (1 - Math.exp(-dt * 4)),
        }
        if (vista.current) {
          vista.current.style.perspectiveOrigin = `${(olho.x * ANEL.olhoX).toFixed(1)}px ${(olho.y * ANEL.olhoY).toFixed(1)}px`
        }
      }
      pedido = window.requestAnimationFrame(quadro)
    }
    pedido = window.requestAnimationFrame(quadro)
    return () => {
      window.cancelAnimationFrame(pedido)
      window.removeEventListener('pointermove', aoMoverMouse)
    }
  }, [])

  // Arrastar: gira com inércia; um toque sem arrasto num painel do lado traz ele para a frente.
  function aoApertar(evento: PointerEvent<HTMLDivElement>) {
    if (evento.button !== 0) return
    const painel = (evento.target as HTMLElement).closest<HTMLElement>('[data-i]')
    arrasto.current = {
      x0: evento.clientX,
      pos0: pos.current,
      andou: 0,
      x: evento.clientX,
      t: performance.now(),
      v: 0,
      alvo: painel ? Number(painel.dataset.i) : null,
    }
    evento.currentTarget.setPointerCapture(evento.pointerId)
    mexeu()
  }

  function aoMover(evento: PointerEvent<HTMLDivElement>) {
    const a = arrasto.current
    if (!a) return
    const k = escala.k
    const dx = (evento.clientX - a.x0) / k
    const agora = performance.now()
    a.andou = Math.max(a.andou, Math.abs(dx))
    if (a.andou > ANEL.limiteToque) {
      pos.current = a.pos0 - dx / ANEL.pxPorPasso
      alvo.current = pos.current
      const d = agora - a.t
      if (d > 0) a.v = a.v * 0.6 + (-(evento.clientX - a.x) / k / ANEL.pxPorPasso / (d / 1000)) * 0.4
    }
    a.x = evento.clientX
    a.t = agora
    mexeu()
  }

  function aoSoltar() {
    const a = arrasto.current
    arrasto.current = null
    if (!a) return
    mexeu()
    if (a.andou > ANEL.limiteToque) {
      alvo.current = Math.round(pos.current + limitar(a.v * ANEL.inercia, -ANEL.maxInercia, ANEL.maxInercia))
      return
    }
    if (a.alvo !== null && a.alvo !== Math.round(pos.current)) alvo.current = a.alvo
  }

  const roda = useRef({ soma: 0, ultima: 0 })
  function aoRodar(evento: WheelEvent<HTMLDivElement>) {
    const r = roda.current
    r.soma += Math.abs(evento.deltaX) > Math.abs(evento.deltaY) ? evento.deltaX : evento.deltaY
    const agora = performance.now()
    if (Math.abs(r.soma) > 40 && agora - r.ultima > 140) {
      girar(Math.sign(r.soma))
      r.soma = 0
      r.ultima = agora
    }
  }

  function aoTeclar(evento: KeyboardEvent<HTMLElement>) {
    if ((evento.target as HTMLElement).closest('input, textarea, [role="menu"]')) return
    if (evento.key === 'ArrowRight') {
      evento.preventDefault()
      girar(1)
    } else if (evento.key === 'ArrowLeft') {
      evento.preventDefault()
      girar(-1)
    }
  }

  const indices = janela(centro, n)
  const alcance = (i: number): ModoPainel =>
    i === centro ? 'frente' : Math.abs(i - centro) <= ANEL.alcancePlayer ? 'perto' : 'longe'

  return (
    <article className={estilos.palco} aria-labelledby={idNome} aria-roledescription="anel de formatos" onKeyDown={aoTeclar}>
      {cabecalho}

      <div
        ref={cena}
        className={estilos.cena}
        onPointerDown={aoApertar}
        onPointerMove={aoMover}
        onPointerUp={aoSoltar}
        onPointerCancel={() => {
          arrasto.current = null
        }}
        onWheel={aoRodar}
      >
        <div
          className={estilos.estagio}
          style={{ transform: `translateY(${escala.centroY}px) scale(${escala.k})` }}
        >
          <div ref={vista} className={estilos.vista}>
            <div ref={anel} className={estilos.anel}>
              {indices.map((i) => {
                const formato = formatos[modulo(i, n)]
                return (
                  <PainelAnel
                    key={formato.id}
                    formato={formato}
                    indice={i}
                    distancia={Math.abs(i - centro)}
                    modo={alcance(i)}
                    destacado={formato.id === destaque}
                    saindo={!!saindo?.has(formato.id)}
                  />
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {formatoFrente && (
        <div ref={info} className={estilos.info}>
          <div className={estilos.meta}>
            <SeloFacilidade facilidade={formatoFrente.facilidade} />
            <p className={estilos.quem}>
              <span className="so-leitor">Mandado por </span>
              {primeiroNome(formatoFrente.mandado_por.nome)}
              <span aria-hidden="true"> · </span>
              <span className="so-leitor">, em </span>
              <time dateTime={formatoFrente.mandado_em}>{dataCurta(formatoFrente.mandado_em)}</time>
            </p>
          </div>
          <div className={estilos.linhaNome}>
            <h2 id={idNome} className={estilos.nome} tabIndex={-1}>
              {formatoFrente.nome}
            </h2>
            <MenuMaisOpcoes
              nomeFormato={formatoFrente.nome}
              aoEditar={() => aoEditar(formatoFrente)}
              aoApagar={() => aoApagar(formatoFrente)}
            />
          </div>
        </div>
      )}
      {formatoFrente && (
        <div className={estilos.ficha}>
          <button type="button" className={estilos.seta} onClick={() => girar(-1)} aria-label="Formato anterior">
            <IconChevronLeft size={24} stroke={1.75} aria-hidden="true" />
          </button>
          <span className={estilos.contador} aria-live="polite">
            <span className="so-leitor">Formato </span>
            {contagemAnel(frente + 1, n)}
          </span>
          <div className={estilos.acoes}>
            <BotaoColecao
              naColecao={formatoFrente.na_minha_colecao}
              nomeFormato={formatoFrente.nome}
              aoTocar={() => aoAlternarColecao(formatoFrente)}
            />
            <a className={estilos.insta} href={formatoFrente.link} target="_blank" rel="noopener noreferrer">
              <IconBrandInstagram size={18} stroke={1.75} aria-hidden="true" />
              <span>Ver no Instagram</span>
              <span className="so-leitor"> (abre em outra aba)</span>
            </a>
          </div>
          <button type="button" className={estilos.seta} onClick={() => girar(1)} aria-label="Próximo formato">
            <IconChevronRight size={24} stroke={1.75} aria-hidden="true" />
          </button>
        </div>
      )}
    </article>
  )
}
