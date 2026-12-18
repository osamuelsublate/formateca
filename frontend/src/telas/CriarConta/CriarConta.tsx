import { IconAlertCircle } from '@tabler/icons-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from 'react'
import { useNavigate, useParams } from 'react-router'

import { ErroApi } from '../../api/cliente'
import { apiConvites } from '../../api/convites'
import { Botao } from '../../componentes/Botao/Botao'
import { Campo } from '../../componentes/Campo/Campo'
import { Logo } from '../../componentes/Logo/Logo'
import { useSessao } from '../../estado/sessao'
import estilos from '../Entrar/Entrar.module.css'

type Estado = 'carregando' | 'valido' | 'indisponivel' | 'sem-conexao'
type NomeCampo = 'nome' | 'email' | 'senha'
type Erros = Partial<Record<NomeCampo, string>>

const TEXTOS = {
  nomeVazio: 'Digite o seu nome.',
  emailVazio: 'Digite o seu email.',
  emailInvalido: 'Digite um email válido, como nome@exemplo.com.',
  emailRepetido: 'Esse email já tem acesso à Formateca. Entre com ele na tela Entrar.',
  senhaVazia: 'Crie uma senha.',
  senhaCurta: 'A senha precisa ter pelo menos 8 caracteres.',
  semConexao: 'Não deu para falar com a Formateca. Confira a internet e tente de novo.',
  falhaGeral: 'Não deu para criar a conta agora. Tente de novo.',
}

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ORDEM: NomeCampo[] = ['nome', 'email', 'senha']

/**
 * Criar conta pelo convite (spec/telas.md, tela 6; spec/visual.md, revisão 10): quem abre o link de
 * convite cria a própria conta e já entra. Link usado ou inexistente: "Convite indisponível".
 */
export function CriarConta() {
  const { codigo = '' } = useParams()
  const navegar = useNavigate()
  const { definirPessoa } = useSessao()

  const [estado, setEstado] = useState<Estado>('carregando')
  const [convidadoPor, setConvidadoPor] = useState('')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState<Erros>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)

  const titulo = useRef<HTMLHeadingElement>(null)
  const campoNome = useRef<HTMLInputElement>(null)
  const campoEmail = useRef<HTMLInputElement>(null)
  const campoSenha = useRef<HTMLInputElement>(null)
  const refs: Record<NomeCampo, RefObject<HTMLInputElement | null>> = {
    nome: campoNome,
    email: campoEmail,
    senha: campoSenha,
  }

  useEffect(() => {
    let ativo = true
    apiConvites
      .conferir(codigo)
      .then((r) => {
        if (!ativo) return
        setConvidadoPor(r.convidado_por)
        setEstado('valido')
      })
      .catch((erro) => {
        if (!ativo) return
        setEstado(erro instanceof ErroApi && erro.codigo === 'sem_conexao' ? 'sem-conexao' : 'indisponivel')
      })
    return () => {
      ativo = false
    }
  }, [codigo])

  useEffect(() => {
    if (estado !== 'carregando') titulo.current?.focus()
  }, [estado])

  function mostrarErros(lista: Erros) {
    setErros(lista)
    const primeiro = ORDEM.find((campo) => lista[campo])
    if (primeiro) refs[primeiro].current?.focus()
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (ocupado) return
    setErroGeral(null)

    const encontrados: Erros = {}
    if (!nome.trim()) encontrados.nome = TEXTOS.nomeVazio
    if (!email.trim()) encontrados.email = TEXTOS.emailVazio
    else if (!EMAIL_VALIDO.test(email.trim())) encontrados.email = TEXTOS.emailInvalido
    if (!senha) encontrados.senha = TEXTOS.senhaVazia
    else if (senha.length < 8) encontrados.senha = TEXTOS.senhaCurta
    if (Object.keys(encontrados).length > 0) {
      mostrarErros(encontrados)
      return
    }
    setErros({})

    setOcupado(true)
    try {
      const pessoa = await apiConvites.criarConta(codigo, { nome: nome.trim(), email: email.trim(), senha })
      definirPessoa(pessoa)
      navegar('/', { replace: true })
    } catch (erro) {
      setOcupado(false)
      if (!(erro instanceof ErroApi)) {
        setErroGeral(TEXTOS.falhaGeral)
      } else if (erro.codigo === 'convite_invalido') {
        setEstado('indisponivel')
      } else if (erro.codigo === 'email_ja_cadastrado') {
        mostrarErros({ email: TEXTOS.emailRepetido })
      } else if (erro.codigo === 'campo_invalido' && erro.campo) {
        const porCampo: Erros = { nome: TEXTOS.nomeVazio, email: TEXTOS.emailInvalido, senha: TEXTOS.senhaCurta }
        const campo = erro.campo as NomeCampo
        if (porCampo[campo]) mostrarErros({ [campo]: porCampo[campo] })
        else setErroGeral(TEXTOS.falhaGeral)
      } else if (erro.codigo === 'sem_conexao') {
        setErroGeral(TEXTOS.semConexao)
      } else {
        setErroGeral(TEXTOS.falhaGeral)
      }
    }
  }

  function irPara(proximo: RefObject<HTMLInputElement | null>) {
    return (evento: KeyboardEvent<HTMLInputElement>) => {
      if (evento.key === 'Enter') {
        evento.preventDefault()
        proximo.current?.focus()
      }
    }
  }

  if (estado === 'carregando') return <main className={estilos.tela} aria-busy="true" />

  if (estado !== 'valido') {
    const semConexao = estado === 'sem-conexao'
    return (
      <main className={estilos.tela}>
        <div className={estilos.coluna}>
          <div className={estilos.marca}>
            <Logo versao="vertical" tamanho="entrada" />
          </div>
          <div className={estilos.cabecalho}>
            <h1 ref={titulo} tabIndex={-1} className={estilos.titulo}>
              {semConexao ? 'Sem conexão' : 'Convite indisponível'}
            </h1>
            <p className={estilos.texto}>
              {semConexao
                ? TEXTOS.semConexao
                : 'Esse convite já foi usado ou não existe. Peça um link novo para quem te convidou.'}
            </p>
          </div>
          <Botao larguraTotal onClick={() => (semConexao ? window.location.reload() : navegar('/entrar', { replace: true }))}>
            {semConexao ? 'Tentar de novo' : 'Ir para Entrar'}
          </Botao>
        </div>
      </main>
    )
  }

  return (
    <main className={estilos.tela}>
      <div className={estilos.coluna}>
        <div className={estilos.marca}>
            <Logo versao="vertical" tamanho="entrada" />
          </div>

        <div className={estilos.cabecalho}>
          <h1 ref={titulo} tabIndex={-1} className={estilos.titulo}>
            Crie a sua conta
          </h1>
          <p className={estilos.texto}>{convidadoPor} convidou você para a Formateca.</p>
        </div>

        <form className={estilos.formulario} onSubmit={enviar} noValidate>
          <Campo
            ref={campoNome}
            rotulo="Nome"
            valor={nome}
            aoMudar={setNome}
            erro={erros.nome}
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            maxLength={80}
            onKeyDown={irPara(campoEmail)}
          />
          <Campo
            ref={campoEmail}
            rotulo="Email"
            type="email"
            inputMode="email"
            valor={email}
            aoMudar={setEmail}
            erro={erros.email}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            maxLength={254}
            onKeyDown={irPara(campoSenha)}
          />
          <Campo
            ref={campoSenha}
            rotulo="Senha"
            type="password"
            valor={senha}
            aoMudar={setSenha}
            erro={erros.senha}
            ajuda="Pelo menos 8 caracteres."
            autoComplete="new-password"
            enterKeyHint="go"
            maxLength={128}
          />

          <div className={estilos.rodape}>
            {erroGeral && (
              <p className={estilos.erroGeral} role="alert">
                <IconAlertCircle size={20} stroke={1.75} aria-hidden="true" className={estilos.iconeErro} />
                <span>{erroGeral}</span>
              </p>
            )}
            <Botao type="submit" larguraTotal ocupado={ocupado} textoOcupado="Criando conta…">
              Criar conta e entrar
            </Botao>
          </div>
        </form>
      </div>
    </main>
  )
}
