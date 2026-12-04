// Placeholder criado pelo E1 — o E3 refaz esta página (login encenado com conta institucional).
// Já permite "Entrar como…" qualquer aluno da store ou o Administrador, para destravar os testes.
import { useNavigate } from 'react-router-dom'
import { ChevronRight, ShieldCheck } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ADMIN, useStore } from '@/store'
import { iniciais, nomeMatriz } from '@/lib/format'
import Marca, { GRADIENTE_IMD } from '@/components/layout/Marca'
import { cn } from '@/lib/utils'

function OpcaoPerfil({ nome, detalhe, icone, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 w-full items-center gap-3 rounded-md border border-border bg-card px-3 py-2 text-left transition-colors hover:border-imd-blue-dark hover:bg-imd-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2"
    >
      <Avatar className="size-9">
        <AvatarFallback className="bg-imd-blue-50 text-sm font-semibold text-imd-blue">{icone ?? iniciais(nome)}</AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] leading-5 font-semibold">{nome}</span>
        <span className="truncate text-[13px] leading-5 text-muted-foreground">{detalhe}</span>
      </span>
      <ChevronRight className="size-4 text-line" aria-hidden="true" />
    </button>
  )
}

export default function LoginPage() {
  const alunos = useStore((s) => s.alunos)
  const entrar = useStore((s) => s.entrar)
  const navigate = useNavigate()

  function entrarComo(perfilId) {
    entrar(perfilId)
    navigate(perfilId === ADMIN.id ? '/matriz' : '/', { replace: true })
  }

  return (
    <div className={cn('flex min-h-svh items-center justify-center px-4 py-10', GRADIENTE_IMD)}>
      <div className="flex w-full max-w-[400px] flex-col gap-6 rounded-lg bg-card p-6 shadow-md">
        <div className="flex flex-col gap-1">
          <Marca className="text-3xl" />
          <p className="text-[15px] leading-6 text-muted-foreground">Seu caminho no Bacharelado em Tecnologia da Informação.</p>
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-base leading-6 font-semibold">Entrar como…</h1>
          <ul className="flex flex-col gap-2">
            {Object.values(alunos).map((aluno) => (
              <li key={aluno.id}>
                <OpcaoPerfil nome={aluno.nome} detalhe={`Aluno · ${nomeMatriz(aluno.matrizId)}`} onClick={() => entrarComo(aluno.id)} />
              </li>
            ))}
            <li>
              <OpcaoPerfil
                nome={ADMIN.nome}
                detalhe={ADMIN.descricao}
                icone={<ShieldCheck className="size-4" aria-hidden="true" />}
                onClick={() => entrarComo(ADMIN.id)}
              />
            </li>
          </ul>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">Protótipo acadêmico. Nenhum dado real é usado.</p>
      </div>
    </div>
  )
}
