import { IconAlertCircle } from '@tabler/icons-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from 'react'
import { useNavigate } from 'react-router'

import { apiAcesso } from '../../api/acesso'
import { ErroApi } from '../../api/cliente'
import { Botao } from '../../componentes/Botao/Botao'
import { Campo } from '../../componentes/Campo/Campo'
import { Logo } from '../../componentes/Logo/Logo'
import { useSessao } from '../../estado/sessao'
import estilos from './Entrar.module.css'

type Modo = 'carregando' | 'entrar' | 'primeiro'
type NomeCampo = 'nome' | 'email' | 'senha'
type Erros = Partial<Record<NomeCampo, string>>

const TEXTOS = {
  nomeVazio: 'Digite o seu nome.',
  emailVazio: 'Digite o seu email.',
  emailInvalido: 'Digite um email válido, como nome@exemplo.com.',
  senhaVazia: 'Digite a sua senha.',
  senhaCurta: 'A senha precisa ter pelo menos 8 caracteres.',
  naoConferem: 'Email ou senha não conferem. Confira e tente de novo.',
  sessaoTerminou: 'Sua sessão terminou. Entre de novo.',
  semConexao: 'Não deu para falar com a Formateca. Confira a internet e tente de novo.',
  falhaGeral: 'Não deu para entrar agora. Tente de novo.',
  jaTemPrimeiro: 'A Formateca já tem um primeiro acesso. Entre com o seu email e senha.',
}

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Entrar() {
  const navegar = useNavigate()
  const { definirPessoa, sessaoTerminou } = useSessao()

  const [modo, setModo] = useState<Modo>('carregando')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState<Erros>({})
  const [erroGeral, setErroGeral] = useState<string | null>(sessaoTerminou ? TEXTOS.sessaoTerminou : null)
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

  const primeiro = modo === 'primeiro'

  useEffect(() => {
    let ativo = true
    apiAcesso
      .inicio()
      .then((r) => ativo && setModo(r.precisa_primeiro_acesso ? 'primeiro' : 'entrar'))
      .catch(() => {
        if (!ativo) return
        setModo('entrar')
        setErroGeral(TEXTOS.semConexao)
      })
    return () => {
      ativo = false
    }
  }, [])

  // Ao trocar de tela (ou de modo), o foco vai para o título.
  useEffect(() => {
    if (modo !== 'carregando') titulo.current?.focus()
  }, [modo])

  function conferir(): Erros {
    const novos: Erros = {}
    if (primeiro && !nome.trim()) novos.nome = TEXTOS.nomeVazio
    if (!email.trim()) novos.email = TEXTOS.emailVazio
    else if (primeiro && !EMAIL_VALIDO.test(email.trim())) novos.email = TEXTOS.emailInvalido
    if (!senha) novos.senha = TEXTOS.senhaVazia
    else if (primeiro && senha.length < 8) novos.senha = TEXTOS.senhaCurta
    return novos
  }

  function focarPrimeiroErro(lista: Erros) {
    const ordem: NomeCampo[] = ['nome', 'email', 'senha']
    const primeiroComErro = ordem.find((campo) => lista[campo])
    if (primeiroComErro) refs[primeiroComErro].current?.focus()
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (ocupado) return
    const encontrados = conferir()
    setErros(encontrados)
    setErroGeral(null)
    if (Object.keys(encontrados).length > 0) {
      focarPrimeiroErro(encontrados)
      return
    }

    setOcupado(true)
    try {
      const pessoa = primeiro
        ? await apiAcesso.criarPrimeiraPessoa({ nome: nome.trim(), email: email.trim(), senha })
        : await apiAcesso.entrar({ email: email.trim(), senha })
      definirPessoa(pessoa)
      navegar('/', { replace: true })
    } catch (erro) {
      tratarErro(erro)
      setOcupado(false)
    }
  }

  function tratarErro(erro: unknown) {
    if (!(erro instanceof ErroApi)) {
      setErroGeral(TEXTOS.falhaGeral)
      return
    }
    if (erro.codigo === 'sem_conexao') {
      setErroGeral(TEXTOS.semConexao)
    } else if (erro.codigo === 'credenciais_invalidas') {
      setErroGeral(TEXTOS.naoConferem)
    } else if (erro.codigo === 'ja_existe_pessoa') {
      setModo('entrar')
      setErroGeral(TEXTOS.jaTemPrimeiro)
    } else if (erro.codigo === 'campo_invalido' && erro.campo) {
      const porCampo: Erros = {
        nome: TEXTOS.nomeVazio,
        email: TEXTOS.emailInvalido,
        senha: TEXTOS.senhaCurta,
      }
      const campo = erro.campo as NomeCampo
      if (campo in porCampo) {
        const lista = { [campo]: porCampo[campo] }
        setErros(lista)
        focarPrimeiroErro(lista)
      } else {
        setErroGeral(TEXTOS.falhaGeral)
      }
    } else {
      setErroGeral(TEXTOS.falhaGeral)
    }
  }

  // Enter leva ao próximo campo; no último, envia.
  function irParaProximo(proximo: RefObject<HTMLInputElement | null> | null) {
    return (evento: KeyboardEvent<HTMLInputElement>) => {
      if (evento.key === 'Enter' && proximo) {
        evento.preventDefault()
        proximo.current?.focus()
      }
    }
  }

  if (modo === 'carregando') {
    return <main className={estilos.tela} aria-busy="true" />
  }

  return (
    <main className={estilos.tela}>
      <div className={estilos.coluna}>
        <div className={estilos.marca}>
          <Logo versao="vertical" tamanho="entrada" />
        </div>

        <div className={estilos.cabecalho}>
          {/* "Entrar" não aparece em cima (pedido da pessoa): o botão já diz. Fica para leitor de tela. */}
          <h1 ref={titulo} tabIndex={-1} className={primeiro ? estilos.titulo : 'so-leitor'}>
            {primeiro ? 'Boas-vindas à Formateca' : 'Entrar'}
          </h1>
          {primeiro && (
            <p className={estilos.texto}>Crie o primeiro acesso. Depois você cadastra o resto da equipe.</p>
          )}
        </div>

        <form className={estilos.formulario} onSubmit={enviar} noValidate>
          {primeiro && (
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
              onKeyDown={irParaProximo(campoEmail)}
            />
          )}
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
            onKeyDown={irParaProximo(campoSenha)}
          />
          <Campo
            ref={campoSenha}
            rotulo="Senha"
            type="password"
            valor={senha}
            aoMudar={setSenha}
            erro={erros.senha}
            ajuda={primeiro ? 'Pelo menos 8 caracteres.' : undefined}
            autoComplete={primeiro ? 'new-password' : 'current-password'}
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
            <Botao type="submit" larguraTotal ocupado={ocupado} textoOcupado={primeiro ? 'Criando acesso…' : 'Entrando…'}>
              {primeiro ? 'Criar acesso e entrar' : 'Entrar'}
            </Botao>
          </div>
        </form>
      </div>
    </main>
  )
}
