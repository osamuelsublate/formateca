import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { ErroApi } from '../../api/cliente'
import { apiFormatos, type Facilidade } from '../../api/formatos'
import { AvisoNoLugar } from '../../componentes/AvisoNoLugar/AvisoNoLugar'
import { Botao } from '../../componentes/Botao/Botao'
import { Campo } from '../../componentes/Campo/Campo'
import { EscolhaFacilidade } from '../../componentes/EscolhaFacilidade/EscolhaFacilidade'
import { Esqueleto } from '../../componentes/Esqueleto/Esqueleto'
import { FolhaInferior } from '../../componentes/FolhaInferior/FolhaInferior'
import { JanelaConfirmacao } from '../../componentes/JanelaConfirmacao/JanelaConfirmacao'
import { useAvisos } from '../../estado/avisos'
import estilos from './MandarFormato.module.css'

type NomeCampo = 'link' | 'nome' | 'facilidade'
type Erros = Partial<Record<NomeCampo, ReactNode>>
type Valores = { link: string; nome: string; facilidade: Facilidade | null }

const TEXTOS = {
  linkVazio: 'Cole o link do post ou reel do Instagram.',
  linkInvalido: 'Esse link não é de um post ou reel do Instagram. Copie o link pelo botão compartilhar do post.',
  nomeVazio: 'Dê um nome ao formato.',
  facilidadeVazia: 'Escolha a facilidade de reproduzir.',
  falhaAoMandar: 'Não deu para salvar agora. Confira a internet e toque em Mandar formato de novo.',
  falhaAoSalvar: 'Não deu para salvar agora. Confira a internet e toque em Salvar alterações de novo.',
  sumiu: 'Esse formato não está mais na biblioteca. Alguém da equipe pode ter apagado.',
  falhaAoAbrir: 'Não deu para abrir o formato. Confira a internet e tente de novo.',
}

const ORDEM: NomeCampo[] = ['link', 'nome', 'facilidade']
const VAZIO: Valores = { link: '', nome: '', facilidade: null }

/** "Colar" só aparece nos navegadores que deixam ler o que foi copiado. */
const PODE_COLAR = typeof navigator !== 'undefined' && typeof navigator.clipboard?.readText === 'function'

type Props = {
  modo: 'novo' | 'editar'
  /** Lista que fica por trás da janela e para onde se volta (Biblioteca ou Minha coleção). */
  voltarPara: string
}

/**
 * Mandar formato e Editar formato (spec/visual.md, revisões 3 e 4): janela por cima da lista.
 * Fechar (X, Cancelar, Esc, tocar fora ou voltar do navegador) volta para a lista, no mesmo ponto.
 */
export function MandarFormato({ modo, voltarPara }: Props) {
  const navegar = useNavigate()
  const mostrarAviso = useAvisos()
  const editar = modo === 'editar'
  const parametros = useParams()
  const idEditado = editar ? Number(parametros.id) : undefined

  const [valores, setValores] = useState<Valores>(VAZIO)
  const [original, setOriginal] = useState<Valores>(VAZIO)
  const [carregando, setCarregando] = useState(editar)
  const [sumiu, setSumiu] = useState(false)
  const [erroAoAbrir, setErroAoAbrir] = useState(false)
  const [tentativa, setTentativa] = useState(0)
  const [erros, setErros] = useState<Erros>({})
  const [falhou, setFalhou] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [confirmarDescarte, setConfirmarDescarte] = useState(false)

  const campoLink = useRef<HTMLInputElement>(null)
  const campoNome = useRef<HTMLInputElement>(null)
  const campoFacilidade = useRef<HTMLInputElement>(null)
  const refs: Record<NomeCampo, RefObject<HTMLInputElement | null>> = {
    link: campoLink,
    nome: campoNome,
    facilidade: campoFacilidade,
  }

  // Nomes que já existem na biblioteca, para o campo de nome sugerir (spec/visual.md, revisão 11).
  const [nomesExistentes, setNomesExistentes] = useState<string[]>([])
  useEffect(() => {
    let ativo = true
    apiFormatos
      .listar()
      .then(({ formatos }) => {
        if (!ativo) return
        // Sem repetir: nomes iguais com maiúsculas ou espaços diferentes ficam na grafia mais usada.
        const grupos = new Map<string, Map<string, number>>()
        for (const { nome } of formatos) {
          const grafia = nome.trim().replace(/\s+/g, ' ')
          const chave = grafia.toLocaleLowerCase('pt-BR')
          const grafias = grupos.get(chave) ?? new Map<string, number>()
          grafias.set(grafia, (grafias.get(grafia) ?? 0) + 1)
          grupos.set(chave, grafias)
        }
        const nomes = [...grupos.values()].map((g) => [...g.entries()].sort((a, b) => b[1] - a[1])[0][0])
        setNomesExistentes(nomes.sort((a, b) => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' })))
      })
      .catch(() => {
        // Sem a lista, o campo funciona como antes: a pessoa escreve o nome.
      })
    return () => {
      ativo = false
    }
  }, [])

  // Editar: abre o formato com os campos preenchidos.
  useEffect(() => {
    if (!editar || !idEditado) return
    let ativo = true
    setCarregando(true)
    setErroAoAbrir(false)
    apiFormatos
      .obter(idEditado)
      .then((formato) => {
        if (!ativo) return
        const atuais = { link: formato.link, nome: formato.nome, facilidade: formato.facilidade }
        setValores(atuais)
        setOriginal(atuais)
        setCarregando(false)
        window.requestAnimationFrame(() => campoNome.current?.focus())
      })
      .catch((erro) => {
        if (!ativo) return
        setCarregando(false)
        if (erro instanceof ErroApi && erro.codigo === 'formato_nao_encontrado') setSumiu(true)
        else if (!(erro instanceof ErroApi) || erro.status !== 401) setErroAoAbrir(true)
      })
    return () => {
      ativo = false
    }
  }, [editar, idEditado, tentativa])

  const sujo =
    valores.link.trim() !== original.link.trim() ||
    valores.nome.trim() !== original.nome.trim() ||
    valores.facilidade !== original.facilidade

  function mudar<C extends keyof Valores>(campo: C, valor: Valores[C]) {
    setValores((atuais) => ({ ...atuais, [campo]: valor }))
    // Mexeu no campo: o aviso dele sai, e o link volta a ser conferido ao sair do campo.
    setErros((atuais) => (atuais[campo] ? { ...atuais, [campo]: undefined } : atuais))
  }

  function fechar() {
    if (ocupado) return
    if (sujo && !sumiu) setConfirmarDescarte(true)
    else navegar(voltarPara)
  }

  function mostrarErros(lista: Erros) {
    setErros(lista)
    const primeiro = ORDEM.find((campo) => lista[campo])
    if (primeiro) refs[primeiro].current?.focus()
  }

  function erroRepetido(id: number, nome: string): ReactNode {
    return (
      <>
        {`Esse formato já está na biblioteca com o nome "${nome}". `}
        <Link to={`/?destaque=${id}`} className={estilos.verNaBiblioteca}>
          Ver na biblioteca
        </Link>
      </>
    )
  }

  // O link é conferido assim que sai do campo (e logo depois de "Colar"). A regra fica no backend.
  async function conferirLink(texto: string) {
    if (!texto.trim()) return
    try {
      const resultado = await apiFormatos.conferirLink(texto.trim(), idEditado)
      setErros((atuais) => ({
        ...atuais,
        link: resultado.repetido ? erroRepetido(resultado.repetido.id, resultado.repetido.nome) : undefined,
      }))
    } catch (erro) {
      if (erro instanceof ErroApi && erro.codigo === 'link_invalido') {
        setErros((atuais) => ({ ...atuais, link: TEXTOS.linkInvalido }))
      }
      // Sem internet aqui não avisa nada: a conferência de verdade acontece ao salvar.
    }
  }

  async function colar() {
    try {
      const texto = (await navigator.clipboard.readText()).trim()
      if (!texto) return
      mudar('link', texto)
      void conferirLink(texto)
      campoNome.current?.focus()
    } catch {
      // A pessoa não deixou ler o que foi copiado: ela cola pelo teclado.
    }
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (ocupado) return
    setFalhou(false)

    const encontrados: Erros = {}
    if (!valores.link.trim()) encontrados.link = TEXTOS.linkVazio
    if (!valores.nome.trim()) encontrados.nome = TEXTOS.nomeVazio
    if (!valores.facilidade) encontrados.facilidade = TEXTOS.facilidadeVazia
    if (Object.keys(encontrados).length > 0 || !valores.facilidade) {
      mostrarErros(encontrados)
      return
    }
    setErros({})

    const dados = { link: valores.link.trim(), nome: valores.nome.trim(), facilidade: valores.facilidade }
    setOcupado(true)
    try {
      if (editar && idEditado) {
        await apiFormatos.editar(idEditado, dados)
        mostrarAviso({ tipo: 'sucesso', texto: 'Alterações salvas' })
        navegar(`${voltarPara}?destaque=${idEditado}`)
      } else {
        const formato = await apiFormatos.mandar(dados)
        mostrarAviso({ tipo: 'sucesso', texto: 'Formato mandado para a biblioteca' })
        navegar(`/?destaque=${formato.id}`)
      }
    } catch (erro) {
      setOcupado(false)
      tratarErro(erro)
    }
  }

  function tratarErro(erro: unknown) {
    if (!(erro instanceof ErroApi)) {
      setFalhou(true)
      return
    }
    if (erro.codigo === 'formato_nao_encontrado') {
      setSumiu(true)
    } else if (erro.codigo === 'link_invalido') {
      mostrarErros({ link: TEXTOS.linkInvalido })
    } else if (erro.codigo === 'link_repetido') {
      const id = Number(erro.detalhes.formato_id)
      const nome = typeof erro.detalhes.nome === 'string' ? erro.detalhes.nome : ''
      mostrarErros({ link: erroRepetido(id, nome) })
    } else if (erro.codigo === 'campo_invalido' && erro.campo && ORDEM.includes(erro.campo as NomeCampo)) {
      const porCampo: Record<NomeCampo, string> = {
        link: TEXTOS.linkVazio,
        nome: TEXTOS.nomeVazio,
        facilidade: TEXTOS.facilidadeVazia,
      }
      const campo = erro.campo as NomeCampo
      mostrarErros({ [campo]: porCampo[campo] })
    } else if (erro.status !== 401) {
      setFalhou(true)
    }
  }

  // Enter leva ao próximo campo.
  function irPara(proximo: RefObject<HTMLInputElement | null>) {
    return (evento: KeyboardEvent<HTMLInputElement>) => {
      if (evento.key === 'Enter') {
        evento.preventDefault()
        proximo.current?.focus()
      }
    }
  }

  let conteudo: ReactNode
  if (carregando) {
    conteudo = (
      <div className={estilos.formulario} aria-busy="true" aria-label="Carregando o formato">
        {[1, 2].map((n) => (
          <div key={n} className={estilos.esqueletoCampo}>
            <Esqueleto largura="40%" altura="var(--linha-rotulo)" />
            <Esqueleto altura="var(--altura-controle)" canto="var(--canto-campo)" />
          </div>
        ))}
        <Esqueleto altura="var(--altura-controle)" canto="var(--canto-pilula)" />
      </div>
    )
  } else if (erroAoAbrir) {
    conteudo = (
      <AvisoNoLugar
        texto={TEXTOS.falhaAoAbrir}
        acao={{ texto: 'Tentar de novo', aoTocar: () => setTentativa((n) => n + 1) }}
      />
    )
  } else if (sumiu) {
    conteudo = (
      <AvisoNoLugar
        tipo="alerta"
        texto={TEXTOS.sumiu}
        acao={{ texto: 'Ver a biblioteca', aoTocar: () => navegar('/') }}
      />
    )
  } else {
    conteudo = (
      <form className={estilos.formulario} onSubmit={enviar} noValidate>
        <Campo
          ref={campoLink}
          rotulo="Link do Instagram"
          valor={valores.link}
          aoMudar={(texto) => mudar('link', texto)}
          onBlur={() => void conferirLink(valores.link)}
          erro={erros.link}
          ajuda="No Instagram, toque em compartilhar e em Copiar link."
          acaoInterna={
            PODE_COLAR
              ? { texto: 'Colar', rotuloAcessivel: 'Colar o link copiado', aoTocar: () => void colar() }
              : undefined
          }
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          maxLength={2048}
          onKeyDown={irPara(campoNome)}
        />
        <Campo
          ref={campoNome}
          rotulo="Nome do formato"
          valor={valores.nome}
          aoMudar={(texto) => mudar('nome', texto)}
          erro={erros.nome}
          ajuda="Escolha um nome que já existe ou escreva um novo."
          sugestoes={nomesExistentes}
          autoComplete="off"
          autoCapitalize="sentences"
          enterKeyHint="next"
          maxLength={150}
          onKeyDown={irPara(campoFacilidade)}
        />
        <EscolhaFacilidade
          ref={campoFacilidade}
          valor={valores.facilidade}
          aoMudar={(nivel) => mudar('facilidade', nivel)}
          erro={typeof erros.facilidade === 'string' ? erros.facilidade : undefined}
        />

        <div className={estilos.rodape}>
          {falhou && <AvisoNoLugar texto={editar ? TEXTOS.falhaAoSalvar : TEXTOS.falhaAoMandar} />}
          <Botao type="submit" larguraTotal ocupado={ocupado} textoOcupado={editar ? 'Salvando…' : 'Mandando…'}>
            {editar ? 'Salvar alterações' : 'Mandar formato'}
          </Botao>
          <Botao variante="secundario" larguraTotal onClick={fechar}>
            Cancelar
          </Botao>
        </div>
      </form>
    )
  }

  return (
    <>
      <FolhaInferior
        aberta
        aoMudar={(aberta) => {
          if (!aberta) fechar()
        }}
        titulo={editar ? 'Editar formato' : 'Mandar formato'}
        largura="cadastro"
        focoInicial={editar ? undefined : campoLink}
      >
        {conteudo}
      </FolhaInferior>

      <JanelaConfirmacao
        aberta={confirmarDescarte}
        aoMudar={setConfirmarDescarte}
        titulo={editar ? 'Descartar as alterações?' : 'Descartar o formato?'}
        texto="O que você preencheu vai se perder."
        textoPerigo="Descartar"
        textoCancelar="Continuar editando"
        aoConfirmar={() => {
          setConfirmarDescarte(false)
          navegar(voltarPara)
        }}
      />
    </>
  )
}
