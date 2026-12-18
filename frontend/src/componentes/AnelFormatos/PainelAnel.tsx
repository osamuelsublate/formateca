import { IconAlertTriangle } from '@tabler/icons-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'

import type { Formato } from '../../api/formatos'
import { ouvirQuadro, pedirVez, registrarPlayer, saiuDaTela } from '../../estado/coordenadorVideo'
import { ANEL, QUADRO_INSTAGRAM } from './geometria'
import estilos from './AnelFormatos.module.css'

/** frente: o painel da frente (toca); perto: vizinho que mostra o player (a capa); longe: só o nome. */
export type ModoPainel = 'frente' | 'perto' | 'longe'

/** sem: sem player; na-fila: esperando vaga para carregar; carregando; pronto; erro: sem resposta em 10 s. */
type Estado = 'sem' | 'na-fila' | 'carregando' | 'pronto' | 'erro'

const TEMPO_LIMITE_MS = 10_000
/** Espera antes de montar (o anel pode estar girando rápido) e antes de desmontar (pode voltar). */
const ESPERA_MONTAR_MS = 180
const ESPERA_DESMONTAR_MS = 1500

const MIOLO_LARGURA = ANEL.painelLargura - 2 * ANEL.moldura
const MIOLO_ALTURA = ANEL.painelAltura - 2 * ANEL.moldura
const AREA_VIDEO_PADRAO = (QUADRO_INSTAGRAM.largura * 5) / 4

type Props = {
  formato: Formato
  indice: number
  /** Quantas posições o painel está da frente: os mais perto carregam primeiro. */
  distancia: number
  modo: ModoPainel
  destacado: boolean
  saindo: boolean
}

/** Folga na fila do espelho: todos os players de verdade carregam antes dos reflexos. */
const ESPERA_ESPELHO = 100

/**
 * O reflexo com a capa (spec/visual.md, revisão 9): uma cópia do player, recortada igual, que o CSS
 * vira de cabeça para baixo. O navegador não espelha o conteúdo do Instagram, então a cópia é o jeito.
 * Não toca nem recebe toque; entra na fila de carregamento depois dos players de verdade.
 */
function Espelho({ endereco, distancia, style }: { endereco: string; distancia: number; style: CSSProperties }) {
  const quadro = useRef<HTMLIFrameElement>(null)
  const [estado, setEstado] = useState<'na-fila' | 'carregando' | 'pronto'>('na-fila')
  const liberarVez = useRef<(() => void) | null>(null)
  const prioridade = useRef(ESPERA_ESPELHO + distancia)

  // Entra na fila (a posição vale só na entrada); sai dela ao sumir.
  useEffect(() => {
    liberarVez.current = pedirVez(() => setEstado('carregando'), prioridade.current)
    return () => {
      liberarVez.current?.()
      liberarVez.current = null
    }
  }, [])

  // Pronto: devolve a vaga para o próximo da fila.
  useEffect(() => {
    if (estado !== 'pronto') return
    liberarVez.current?.()
    liberarVez.current = null
  }, [estado])

  // Montou (ou não respondeu em 10 s): libera a vaga na fila.
  useEffect(() => {
    const elemento = quadro.current
    if (estado !== 'carregando' || !elemento) return
    let liberado = false
    const pronto = () => {
      if (liberado) return
      liberado = true
      setEstado('pronto')
    }
    const desligar = ouvirQuadro(elemento, { aoMontar: pronto, aoMedir: () => {} })
    const tempo = window.setTimeout(pronto, TEMPO_LIMITE_MS)
    return () => {
      desligar()
      window.clearTimeout(tempo)
    }
  }, [estado])

  return (
    <div className={estilos.espelho}>
      {estado !== 'na-fila' && (
        <iframe
          ref={quadro}
          src={endereco}
          title=""
          aria-hidden="true"
          tabIndex={-1}
          className={`${estilos.video} ${estado === 'pronto' ? estilos.videoPronto : ''}`}
          style={style}
          scrolling="no"
          sandbox="allow-scripts allow-same-origin"
        />
      )}
    </div>
  )
}

/**
 * Um painel do anel (spec/visual.md, revisão 7): a moldura de vidro da referência com o player do
 * Instagram recortado no vídeo. O player é montado direto (como em spec/arquitetura.md) e entra na
 * mesma fila e no mesmo "um vídeo por vez" dos players de antes.
 */
export function PainelAnel({ formato, indice, distancia, modo, destacado, saindo }: Props) {
  const quadro = useRef<HTMLIFrameElement>(null)
  const liberarVez = useRef<(() => void) | null>(null)
  const modoAnterior = useRef<ModoPainel>(modo)

  const [estado, setEstado] = useState<Estado>('sem')
  const [montagem, setMontagem] = useState(0)
  const [areaVideo, setAreaVideo] = useState(AREA_VIDEO_PADRAO)
  const [alturaQuadro, setAlturaQuadro] = useState<number | undefined>(undefined)

  const quer = modo !== 'longe'
  const comQuadro = estado === 'carregando' || estado === 'pronto'

  const recarregar = useCallback(() => {
    setMontagem((atual) => atual + 1)
    setEstado('carregando')
  }, [])

  // Perto da frente: entra na fila (com uma pequena espera). Longe por um tempo: desmonta.
  useEffect(() => {
    if (quer && estado === 'sem') {
      const tempo = window.setTimeout(() => setEstado('na-fila'), ESPERA_MONTAR_MS)
      return () => window.clearTimeout(tempo)
    }
    if (!quer && estado !== 'sem') {
      const tempo = window.setTimeout(() => setEstado('sem'), ESPERA_DESMONTAR_MS)
      return () => window.clearTimeout(tempo)
    }
  }, [quer, estado])

  // Fila: no máximo 3 players carregando ao mesmo tempo (coordenador de vídeo).
  useEffect(() => {
    if (estado === 'na-fila' && !liberarVez.current) {
      liberarVez.current = pedirVez(
        () => setEstado((atual) => (atual === 'na-fila' ? 'carregando' : atual)),
        distancia,
      )
    }
    if (estado !== 'na-fila' && estado !== 'carregando') {
      liberarVez.current?.()
      liberarVez.current = null
    }
  }, [estado])

  useEffect(() => () => liberarVez.current?.(), [])

  // Sem resposta do Instagram em 10 s: erro do vídeo.
  useEffect(() => {
    if (estado !== 'carregando') return
    const tempo = window.setTimeout(() => setEstado('erro'), TEMPO_LIMITE_MS)
    return () => window.clearTimeout(tempo)
  }, [estado, montagem])

  // Mensagens do Instagram (montou, mediu) e registro para o "um vídeo por vez".
  useEffect(() => {
    const elemento = quadro.current
    if (!comQuadro || !elemento) return
    const desligar = ouvirQuadro(elemento, {
      aoMontar: () => setEstado((atual) => (atual === 'carregando' ? 'pronto' : atual)),
      aoMedir: (altura) => {
        setAlturaQuadro(altura)
        const area = altura - QUADRO_INSTAGRAM.cabecalho - QUADRO_INSTAGRAM.rodape
        if (area > 0) setAreaVideo(area)
      },
    })
    const tirar = registrarPlayer(elemento, recarregar)
    return () => {
      desligar()
      tirar()
    }
  }, [comQuadro, montagem, recarregar])

  // Saiu da frente: se o vídeo dele estava tocando, recarrega (o vídeo para).
  useEffect(() => {
    if (modoAnterior.current === 'frente' && modo !== 'frente' && quadro.current) saiuDaTela(quadro.current)
    modoAnterior.current = modo
  }, [modo])

  // Recorte: a área do vídeo cobre o miolo do painel, centrada (sem o cabeçalho e o rodapé do Instagram).
  const escala = Math.max(1, MIOLO_ALTURA / areaVideo, MIOLO_LARGURA / QUADRO_INSTAGRAM.largura)
  const esquerda = (MIOLO_LARGURA - QUADRO_INSTAGRAM.largura * escala) / 2
  const topo = MIOLO_ALTURA / 2 - escala * (QUADRO_INSTAGRAM.cabecalho + areaVideo / 2)

  const endereco = `${formato.incorporacao}?cr=1&wp=${QUADRO_INSTAGRAM.largura}&rd=${encodeURIComponent(window.location.origin)}`
  const frente = modo === 'frente'

  const classes = [
    estilos.painel,
    frente ? estilos.frente : '',
    destacado ? estilos.destacado : '',
    formato.na_minha_colecao ? estilos.guardado : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} data-i={indice} data-saindo={saindo ? '1' : undefined} aria-hidden={frente ? undefined : true}>
      <div className={estilos.quadro}>
        <div className={estilos.miolo}>
          {estado !== 'pronto' && (
            <span className={estilos.nomeNoVidro} aria-hidden="true">
              {formato.nome}
            </span>
          )}

          {comQuadro && (
            <iframe
              key={montagem}
              ref={quadro}
              src={endereco}
              title={`Vídeo do formato ${formato.nome}`}
              className={`${estilos.video} ${estado === 'pronto' ? estilos.videoPronto : ''}`}
              style={{
                height: alturaQuadro,
                transform: `translate(${esquerda}px, ${topo}px) scale(${escala})`,
              }}
              tabIndex={frente ? undefined : -1}
              scrolling="no"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation"
            />
          )}

          {(estado === 'na-fila' || estado === 'carregando') && <span className={estilos.girando} aria-hidden="true" />}

          {estado === 'erro' && (
            <div className={estilos.erroVideo} role={frente ? 'alert' : undefined}>
              <IconAlertTriangle size={22} stroke={1.75} aria-hidden="true" className={estilos.iconeErro} />
              <p>Não deu para mostrar o vídeo. O post pode ter sido apagado ou ficado privado no Instagram.</p>
              {frente && (
                <button type="button" className={estilos.tentar} onClick={recarregar}>
                  Tentar de novo
                </button>
              )}
            </div>
          )}
        </div>
        <i className={estilos.marcador} aria-hidden="true" />
        {/* Painéis do lado: uma tampa recebe o toque (para girar) no lugar do player. */}
        {!frente && <span className={estilos.tampa} />}
        {/* Frente com o vídeo pronto: arrastar em cima gira a roda; o play no meio continua livre. */}
        {frente && estado === 'pronto' && <span className={estilos.tampaFrente} />}
      </div>
      <div className={estilos.reflexo} aria-hidden="true">
        {estado === 'pronto' && (
          <Espelho
            endereco={endereco}
            distancia={distancia}
            style={{ height: alturaQuadro, transform: `translate(${esquerda}px, ${topo}px) scale(${escala})` }}
          />
        )}
      </div>
      <span className={estilos.perfil} aria-hidden="true">
        {formato.nome}
      </span>
    </div>
  )
}
