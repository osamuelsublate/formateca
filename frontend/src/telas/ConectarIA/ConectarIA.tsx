import { IconCopy, IconPlugConnected } from '@tabler/icons-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { ErroApi } from '../../api/cliente'
import { apiMcp, textoParaIA, type SituacaoToken } from '../../api/mcp'
import { AvisoNoLugar } from '../../componentes/AvisoNoLugar/AvisoNoLugar'
import { Botao } from '../../componentes/Botao/Botao'
import { Esqueleto } from '../../componentes/Esqueleto/Esqueleto'
import { JanelaConfirmacao } from '../../componentes/JanelaConfirmacao/JanelaConfirmacao'
import { TopoTela } from '../../componentes/TopoTela/TopoTela'
import { useAvisos } from '../../estado/avisos'
import estilos from './ConectarIA.module.css'

const DATA_E_HORA = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

function quando(iso: string): string {
  return DATA_E_HORA.format(new Date(iso))
}

/**
 * Tela "Conectar IA" (spec/mcp.md): cada pessoa cria o próprio token do MCP (um por pessoa),
 * copia o texto pronto para colar no Claude e revoga quando quiser.
 */
export function ConectarIA() {
  const mostrarAviso = useAvisos()
  const titulo = useRef<HTMLHeadingElement>(null)
  const caixaTexto = useRef<HTMLTextAreaElement>(null)

  const [estado, setEstado] = useState<'carregando' | 'erro' | 'pronta'>('carregando')
  const [situacao, setSituacao] = useState<SituacaoToken | null>(null)
  const [texto, setTexto] = useState<string | null>(null)
  const [criando, setCriando] = useState(false)
  const [confirmarRevogar, setConfirmarRevogar] = useState(false)
  const [revogando, setRevogando] = useState(false)

  const carregar = useCallback(async () => {
    setEstado('carregando')
    try {
      setSituacao(await apiMcp.situacao())
      setEstado('pronta')
    } catch {
      setEstado('erro')
    }
  }, [])

  useEffect(() => {
    titulo.current?.focus()
    void carregar()
  }, [carregar])

  async function criar() {
    if (criando) return
    setCriando(true)
    try {
      const criado = await apiMcp.criar()
      setTexto(textoParaIA(criado.endereco_mcp, criado.token))
      setSituacao({ tem_token: true, criado_em: criado.criado_em, ultimo_uso_em: null, endereco_mcp: criado.endereco_mcp })
      window.requestAnimationFrame(() => caixaTexto.current?.focus())
    } catch (erro) {
      if (erro instanceof ErroApi && erro.codigo === 'token_ja_existe') {
        void carregar()
        mostrarAviso({ tipo: 'erro', texto: 'Você já tem um token. Para criar outro, revogue o atual.' })
      } else if (!(erro instanceof ErroApi) || erro.status !== 401) {
        mostrarAviso({ tipo: 'erro', texto: 'Não deu para criar o token agora. Confira a internet e tente de novo.' })
      }
    } finally {
      setCriando(false)
    }
  }

  async function copiar() {
    if (!texto) return
    try {
      await navigator.clipboard.writeText(texto)
    } catch {
      // Sem permissão para a área de transferência: seleciona o texto e usa o copiar do navegador.
      caixaTexto.current?.select()
      document.execCommand('copy')
    }
    mostrarAviso({ tipo: 'sucesso', texto: 'Texto copiado. Cole no Claude.' })
  }

  async function revogar() {
    setRevogando(true)
    try {
      await apiMcp.revogar()
      setTexto(null)
      setSituacao((atual) => (atual ? { ...atual, tem_token: false, criado_em: null, ultimo_uso_em: null } : atual))
      setConfirmarRevogar(false)
      mostrarAviso({ tipo: 'sucesso', texto: 'Token revogado' })
    } catch (erro) {
      setConfirmarRevogar(false)
      if (!(erro instanceof ErroApi) || erro.status !== 401) {
        mostrarAviso({ tipo: 'erro', texto: 'Não deu para revogar agora. Confira a internet e tente de novo.' })
      }
    } finally {
      setRevogando(false)
    }
  }

  return (
    <main>
      <TopoTela ref={titulo} titulo="Conectar IA" texto="Cadastre formatos conversando com o Claude ou outra IA." />

      <div className={estilos.coluna}>
        {estado === 'carregando' && (
          <div className={estilos.bloco} aria-busy="true" aria-label="Carregando">
            <Esqueleto largura="80%" altura="var(--linha-corpo)" />
            <Esqueleto largura="60%" altura="var(--linha-corpo)" />
            <Esqueleto largura="40%" altura="var(--altura-controle)" canto="var(--canto-pilula)" />
          </div>
        )}

        {estado === 'erro' && (
          <AvisoNoLugar
            texto="Não deu para abrir esta tela. Confira a internet e tente de novo."
            acao={{ texto: 'Tentar de novo', aoTocar: () => void carregar() }}
          />
        )}

        {estado === 'pronta' && situacao && !situacao.tem_token && (
          <section className={estilos.bloco}>
            <span className={estilos.icone} aria-hidden="true">
              <IconPlugConnected size={40} stroke={1.75} />
            </span>
            <p>
              Crie o seu token para conectar o Claude (ou outra IA que aceite MCP) à Formateca. Depois é só mandar o
              link do Instagram na conversa e a IA confere, pergunta o que faltar e cadastra o formato.
            </p>
            <p className={estilos.secundario}>Cada pessoa tem um token só, e os formatos cadastrados com ele aparecem como mandados por ela.</p>
            <div>
              <Botao ocupado={criando} textoOcupado="Criando…" onClick={() => void criar()}>
                Criar token
              </Botao>
            </div>
          </section>
        )}

        {estado === 'pronta' && situacao?.tem_token && texto && (
          <section className={estilos.bloco}>
            <AvisoNoLugar
              tipo="alerta"
              texto="Seu token foi criado e aparece só agora. Copie o texto abaixo e cole numa conversa com o Claude: ele conecta a Formateca sozinho."
            />
            <label htmlFor="texto-para-ia" className={estilos.rotulo}>
              Texto para colar no Claude
            </label>
            <textarea
              id="texto-para-ia"
              ref={caixaTexto}
              className={estilos.texto}
              value={texto}
              readOnly
              rows={14}
              spellCheck={false}
              onFocus={(evento) => evento.currentTarget.select()}
            />
            <div className={estilos.botoes}>
              <Botao icone={<IconCopy size={20} stroke={1.75} aria-hidden="true" />} onClick={() => void copiar()}>
                Copiar texto
              </Botao>
              <Botao variante="secundario" onClick={() => setConfirmarRevogar(true)}>
                Revogar token
              </Botao>
            </div>
          </section>
        )}

        {estado === 'pronta' && situacao?.tem_token && !texto && (
          <section className={estilos.bloco}>
            <p>
              Você já tem um token, criado em {situacao.criado_em ? quando(situacao.criado_em) : '—'}.{' '}
              {situacao.ultimo_uso_em ? `Usado pela última vez em ${quando(situacao.ultimo_uso_em)}.` : 'Ainda não foi usado.'}
            </p>
            <p className={estilos.secundario}>
              Por segurança, o token só aparece na hora de criar. Se você perdeu o texto ou quer trocar de token, revogue
              este e crie outro.
            </p>
            <div>
              <Botao variante="secundario" onClick={() => setConfirmarRevogar(true)}>
                Revogar token
              </Botao>
            </div>
          </section>
        )}
      </div>

      <JanelaConfirmacao
        aberta={confirmarRevogar}
        aoMudar={setConfirmarRevogar}
        titulo="Revogar o token?"
        texto="A IA conectada com ele deixa de cadastrar formatos. Depois você pode criar outro."
        textoPerigo="Revogar token"
        textoOcupado="Revogando…"
        ocupado={revogando}
        aoConfirmar={() => void revogar()}
      />
    </main>
  )
}
