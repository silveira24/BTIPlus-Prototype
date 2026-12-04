// E3 Acesso e perfis (UC 01): login encenado. Não há autenticação real:
// "Entrar com conta institucional" mostra um redirecionamento curto e depois a escolha da conta;
// "Entrar como…" entra direto com um dos alunos de exemplo ou com o Administrador.
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Loader2, ShieldCheck, University } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ADMIN, useStore } from '@/store'
import { iniciais, nomeMatriz } from '@/lib/format'
import Marca, { GRADIENTE_IMD } from '@/components/layout/Marca'
import RestaurarDadosDialog from '@/components/layout/RestaurarDadosDialog'
import { cn } from '@/lib/utils'

// Tempo do "redirecionamento" encenado para a conta institucional
const TEMPO_REDIRECIONAMENTO = 1200

function OpcaoPerfil({ nome, detalhe, icone, destaque, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-center gap-3 rounded-md border border-border bg-card px-3 py-2 text-left transition-colors hover:border-imd-blue-dark hover:bg-imd-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2"
    >
      <Avatar className="size-10">
        <AvatarFallback className="bg-imd-blue-50 text-sm font-semibold text-imd-blue">
          {icone ?? <span aria-hidden="true">{iniciais(nome)}</span>}
        </AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-2">
          <span className="truncate text-[15px] leading-5 font-semibold text-foreground">{nome}</span>
          {destaque && (
            <span className="shrink-0 rounded-full bg-imd-blue-50 px-2 text-xs leading-5 font-medium text-imd-blue">{destaque}</span>
          )}
        </span>
        <span className="text-[13px] leading-5 text-muted-foreground">{detalhe}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-line" aria-hidden="true" />
    </button>
  )
}

function ListaPerfis({ alunos, ultimoPerfilId, aoEscolher }) {
  return (
    <ul className="flex flex-col gap-2">
      {Object.values(alunos).map((aluno) => (
        <li key={aluno.id}>
          <OpcaoPerfil
            nome={aluno.nome}
            detalhe={[aluno.fase, nomeMatriz(aluno.matrizId)].filter(Boolean).join(' · ')}
            destaque={aluno.id === ultimoPerfilId ? 'Último acesso' : null}
            onClick={() => aoEscolher(aluno.id)}
          />
        </li>
      ))}
      <li>
        <OpcaoPerfil
          nome={ADMIN.nome}
          detalhe={ADMIN.descricao}
          icone={<ShieldCheck className="size-5" aria-hidden="true" />}
          destaque={ultimoPerfilId === ADMIN.id ? 'Último acesso' : null}
          onClick={() => aoEscolher(ADMIN.id)}
        />
      </li>
    </ul>
  )
}

export default function LoginPage() {
  const alunos = useStore((s) => s.alunos)
  const ultimoPerfilId = useStore((s) => s.sessao.ultimoPerfilId)
  const entrar = useStore((s) => s.entrar)
  const navigate = useNavigate()
  // 'inicio' → botão institucional + "Entrar como…"; 'redirecionando' → etapa curta; 'conta' → escolha da conta
  const [etapa, setEtapa] = useState('inicio')
  const tituloConta = useRef(null)

  useEffect(() => {
    if (etapa !== 'redirecionando') return
    const timer = setTimeout(() => setEtapa('conta'), TEMPO_REDIRECIONAMENTO)
    return () => clearTimeout(timer)
  }, [etapa])

  useEffect(() => {
    if (etapa === 'conta') tituloConta.current?.focus()
  }, [etapa])

  function entrarComo(perfilId) {
    entrar(perfilId)
    // Aluno sem vínculo verificado é levado a /vinculo pela rota protegida
    navigate(perfilId === ADMIN.id ? '/matriz' : '/', { replace: true })
  }

  return (
    <div className={cn('flex min-h-svh items-center justify-center px-4 py-10', GRADIENTE_IMD)}>
      <main className="flex w-full max-w-[400px] flex-col gap-6 rounded-lg bg-card p-6 shadow-md sm:p-8">
        <div className="flex flex-col gap-2">
          <Marca className="text-4xl" />
          <p className="text-[15px] leading-6 text-muted-foreground">
            Seu caminho no Bacharelado em Tecnologia da Informação do IMD.
          </p>
        </div>

        {etapa === 'inicio' && (
          <>
            <Button size="lg" className="h-11 w-full text-[15px]" onClick={() => setEtapa('redirecionando')}>
              <University className="size-5" aria-hidden="true" />
              Entrar com conta institucional
            </Button>

            <div className="flex items-center gap-3" role="separator" aria-label="ou">
              <span className="h-px flex-1 bg-border" />
              <span className="text-[13px] leading-5 text-muted-foreground" aria-hidden="true">ou</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <section className="flex flex-col gap-3" aria-labelledby="titulo-entrar-como">
              <h1 id="titulo-entrar-como" className="text-base leading-6 font-semibold text-foreground">
                Entrar como…
              </h1>
              <ListaPerfis alunos={alunos} ultimoPerfilId={ultimoPerfilId} aoEscolher={entrarComo} />
            </section>
          </>
        )}

        {etapa === 'redirecionando' && (
          <div role="status" aria-live="polite" className="flex flex-col items-center gap-3 py-10 text-center">
            <Loader2 className="size-8 animate-spin text-imd-blue" aria-hidden="true" />
            <p className="text-[15px] leading-6 font-medium text-foreground">Redirecionando para a conta institucional…</p>
            <p className="text-[13px] leading-5 text-muted-foreground">Encenação: nenhuma senha é pedida no protótipo.</p>
          </div>
        )}

        {etapa === 'conta' && (
          <section className="flex flex-col gap-3" aria-labelledby="titulo-conta">
            <div className="flex flex-col gap-1">
              <h1 id="titulo-conta" ref={tituloConta} tabIndex={-1} className="text-base leading-6 font-semibold text-foreground outline-none">
                Escolha a conta institucional
              </h1>
              <p className="text-[13px] leading-5 text-muted-foreground">Contas de demonstração vinculadas ao IMD.</p>
            </div>
            <ListaPerfis alunos={alunos} ultimoPerfilId={ultimoPerfilId} aoEscolher={entrarComo} />
            <Button variant="ghost" className="h-10 self-start text-muted-foreground" onClick={() => setEtapa('inicio')}>
              <ArrowLeft aria-hidden="true" />
              Voltar
            </Button>
          </section>
        )}

        <div className="flex flex-col items-center gap-1 border-t border-border pt-4">
          {/* Para a apresentação: volta tudo ao estado inicial sem precisar entrar */}
          <RestaurarDadosDialog className="h-10 text-muted-foreground hover:text-imd-blue-dark" />
          <p className="text-center text-xs leading-5 text-muted-foreground">Protótipo acadêmico — dados fictícios</p>
        </div>
      </main>
    </div>
  )
}
