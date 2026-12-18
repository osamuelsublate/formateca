import { IconCopy } from '@tabler/icons-react'
import { useRef, useState } from 'react'

import { ErroApi } from '../../api/cliente'
import { apiConvites, linkDoConvite } from '../../api/convites'
import { AvisoNoLugar } from '../../componentes/AvisoNoLugar/AvisoNoLugar'
import { Botao } from '../../componentes/Botao/Botao'
import { Campo } from '../../componentes/Campo/Campo'
import { FolhaInferior } from '../../componentes/FolhaInferior/FolhaInferior'
import { useAvisos } from '../../estado/avisos'
import estilos from './Equipe.module.css'

type Props = {
  aberta: boolean
  aoMudar: (aberta: boolean) => void
}

/**
 * Folha (celular) ou janela (computador) "Convidar pessoa" (spec/visual.md, revisão 10): gera um link
 * de convite de uso único, que quem convidou copia e manda. Ninguém cria senha para outra pessoa.
 */
export function ConvidarPessoa({ aberta, aoMudar }: Props) {
  const mostrarAviso = useAvisos()
  const [link, setLink] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [falhou, setFalhou] = useState(false)
  const campoLink = useRef<HTMLInputElement>(null)
  const botaoGerar = useRef<HTMLButtonElement>(null)

  async function gerar() {
    if (ocupado) return
    setFalhou(false)
    setOcupado(true)
    try {
      const { codigo } = await apiConvites.gerar()
      setLink(linkDoConvite(codigo))
      window.setTimeout(() => campoLink.current?.select(), 0)
    } catch (erro) {
      if (!(erro instanceof ErroApi) || erro.status !== 401) setFalhou(true)
    } finally {
      setOcupado(false)
    }
  }

  async function copiar() {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      // Sem permissão para a área de transferência: seleciona o link e usa o copiar do navegador.
      campoLink.current?.select()
      document.execCommand('copy')
    }
    mostrarAviso({ tipo: 'sucesso', texto: 'Link copiado. Mande para a pessoa.' })
  }

  function fechar() {
    setLink(null)
    setFalhou(false)
    aoMudar(false)
  }

  return (
    <FolhaInferior
      aberta={aberta}
      aoMudar={(nova) => {
        if (!nova) setLink(null)
        aoMudar(nova)
      }}
      titulo="Convidar pessoa"
      largura="cadastro"
      focoInicial={botaoGerar}
    >
      <div className={estilos.formulario}>
        <p className={estilos.explicacao}>
          Gere um link e mande para a pessoa. Com ele, ela cria a própria conta. O link vale para uma conta só.
        </p>

        {link && (
          <Campo
            ref={campoLink}
            rotulo="Link de convite"
            valor={link}
            aoMudar={() => {}}
            readOnly
            onFocus={(evento) => evento.currentTarget.select()}
            ajuda="Depois que alguém criar a conta com este link, ele para de funcionar."
          />
        )}

        <div className={estilos.botoesFolha}>
          {falhou && <AvisoNoLugar texto="Não deu para gerar o link agora. Confira a internet e tente de novo." />}
          {link ? (
            <>
              <Botao larguraTotal icone={<IconCopy size={20} stroke={1.75} aria-hidden="true" />} onClick={() => void copiar()}>
                Copiar link
              </Botao>
              <Botao variante="secundario" larguraTotal ocupado={ocupado} textoOcupado="Gerando…" onClick={() => void gerar()}>
                Gerar outro link
              </Botao>
            </>
          ) : (
            <>
              <Botao ref={botaoGerar} larguraTotal ocupado={ocupado} textoOcupado="Gerando…" onClick={() => void gerar()}>
                Gerar link
              </Botao>
              <Botao variante="secundario" larguraTotal onClick={fechar}>
                Cancelar
              </Botao>
            </>
          )}
        </div>
      </div>
    </FolhaInferior>
  )
}
