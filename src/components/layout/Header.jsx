import { useNavigate } from 'react-router-dom'
import { LogOut, Menu, Repeat, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ADMIN, usePerfilAtivo, useStore } from '@/store'
import { iniciais, nomeMatriz } from '@/lib/format'

/**
 * Cabeçalho de 64px: título da página à esquerda; perfil ativo e "Trocar perfil" à direita.
 * @param {string} titulo título da rota atual
 * @param {Function} aoAbrirMenu abre a gaveta de navegação (só aparece abaixo de 768px)
 */
export default function Header({ titulo, aoAbrirMenu }) {
  const perfil = usePerfilAtivo()
  const sair = useStore((s) => s.sair)
  const navigate = useNavigate()

  // Trocar perfil e Sair encerram só a sessão: os dados de cada aluno continuam na store
  function trocarPerfil() {
    sair()
    navigate('/login')
  }

  function sairDaSessao() {
    sair()
    navigate('/login', { replace: true })
  }

  const subtitulo = perfil?.tipo === 'admin' ? ADMIN.descricao : nomeMatriz(perfil?.aluno?.matrizId)

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card px-4 md:px-8">
      <Button variant="ghost" size="icon-lg" className="md:hidden" onClick={aoAbrirMenu} aria-label="Abrir menu de navegação">
        <Menu className="size-5" />
      </Button>
      <p className="min-w-0 flex-1 truncate text-lg leading-7 font-semibold text-foreground sm:text-xl">{titulo}</p>

      {perfil && (
        <div className="flex items-center gap-3" data-testid="perfil-ativo">
          <Avatar className="size-9">
            <AvatarFallback className="bg-imd-blue-50 text-sm font-semibold text-imd-blue">
              {perfil.tipo === 'admin' ? <ShieldCheck className="size-4" aria-hidden="true" /> : iniciais(perfil.nome)}
            </AvatarFallback>
          </Avatar>
          <div className="hidden min-w-0 flex-col leading-tight sm:flex">
            <span className="truncate text-[15px] leading-5 font-semibold text-foreground">{perfil.nome}</span>
            <span className="truncate text-[13px] leading-5 text-muted-foreground">{subtitulo}</span>
          </div>
          <Button variant="outline" className="h-10 max-md:min-w-11" onClick={trocarPerfil} aria-label="Trocar perfil">
            <Repeat aria-hidden="true" />
            <span className="hidden sm:inline">Trocar perfil</span>
          </Button>
          <Button variant="ghost" size="icon-lg" onClick={sairDaSessao} aria-label="Sair" title="Sair">
            <LogOut className="size-5" aria-hidden="true" />
          </Button>
        </div>
      )}
    </header>
  )
}
