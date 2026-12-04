import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { usePerfilAtivo } from '@/store'
import Marca, { GRADIENTE_IMD_HORIZONTAL } from './Marca'
import RestaurarDadosDialog from './RestaurarDadosDialog'

/**
 * Conteúdo da barra lateral (usado fixo no desktop e dentro do Sheet no celular).
 * @param {{caminho, rotulo, icone, perfil}[]} navegacao itens (vêm de routes.jsx), filtrados aqui pelo perfil ativo
 * @param {Function} [aoNavegar] chamado ao clicar num item (fecha a gaveta no celular)
 */
export default function Sidebar({ navegacao = [], aoNavegar, className }) {
  const perfil = usePerfilAtivo()
  const itens = navegacao.filter((item) => item.perfil === perfil?.tipo)

  return (
    <div className={cn('flex h-full flex-col bg-panel', className)}>
      {/* Faixa de 4px com o gradiente do IMD */}
      <div className={cn('h-1 shrink-0', GRADIENTE_IMD_HORIZONTAL)} />
      <div className="flex h-[60px] shrink-0 items-center px-6">
        <Marca />
      </div>

      <nav aria-label="Navegação principal" className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="flex flex-col gap-1">
          {itens.map(({ caminho, rotulo, icone: Icone }) => (
            <li key={caminho}>
              <NavLink
                to={caminho}
                end={caminho === '/'}
                onClick={aoNavegar}
                className={({ isActive }) =>
                  cn(
                    'relative flex h-10 items-center gap-3 rounded-md px-3 text-[15px] font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-imd-blue-dark focus-visible:ring-offset-2',
                    isActive
                      ? 'bg-card text-imd-blue shadow-[inset_0_0_0_1px_var(--border)]'
                      : 'text-foreground hover:bg-muted hover:text-imd-blue-dark',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-imd-blue" aria-hidden="true" />
                    )}
                    <Icone className={cn('size-5', isActive ? 'text-imd-blue' : 'text-line')} aria-hidden="true" />
                    {rotulo}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-border px-3 py-3">
        <RestaurarDadosDialog className="h-auto min-h-10 max-md:min-h-11 w-full justify-start py-2 text-left whitespace-normal text-muted-foreground hover:text-imd-blue-dark" />
        <p className="px-3 pt-1 text-xs leading-5 text-muted-foreground">Protótipo acadêmico · dados fictícios</p>
      </div>
    </div>
  )
}
