import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import Sidebar from './Sidebar'
import Header from './Header'

/**
 * Layout das telas internas: barra lateral fixa (248px) no desktop, gaveta abaixo de 768px.
 * @param {{caminho, rotulo, icone, perfil}[]} navegacao itens da barra lateral (definidos em routes.jsx)
 */
export default function AppLayout({ navegacao = [] }) {
  const [menuAberto, setMenuAberto] = useState(false)
  const { pathname } = useLocation()
  const titulo = navegacao.find((item) => item.caminho === pathname)?.rotulo ?? 'BTI+'

  return (
    <div className="min-h-svh bg-background md:flex">
      {/* A barra ocupa a altura toda: o <aside> estica com a página (fundo panel) e o conteúdo fica fixo no topo */}
      <aside className="z-40 hidden w-[248px] shrink-0 border-r border-border bg-panel md:block">
        <div className="sticky top-0 h-svh">
          <Sidebar navegacao={navegacao} />
        </div>
      </aside>

      <Sheet open={menuAberto} onOpenChange={setMenuAberto}>
        <SheetContent side="left" className="w-[248px] gap-0 border-r border-border p-0 sm:max-w-[248px]">
          <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
          <SheetDescription className="sr-only">Escolha uma seção do BTI+</SheetDescription>
          <Sidebar navegacao={navegacao} aoNavegar={() => setMenuAberto(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-h-svh min-w-0 flex-1 flex-col">
        <Header titulo={titulo} aoAbrirMenu={() => setMenuAberto(true)} />
        <main className="flex-1 px-4 py-8 md:px-8">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
