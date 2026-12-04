// Rotas do BTI+ (docs/ARQUITETURA.md). Todas as páginas já existem como placeholders:
// cada épico só edita a própria pasta em src/pages/, sem mexer aqui nem na barra lateral.
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { CalendarRange, FileText, LayoutDashboard, Network, Target, TableProperties } from 'lucide-react'
import AppLayout from '@/components/layout/AppLayout'
import { ADMIN, useStore } from '@/store'
import LoginPage from '@/pages/login'
import VinculoPage from '@/pages/vinculo'
import PainelPage from '@/pages/painel'
import MapaPage from '@/pages/mapa'
import CaminhoPage from '@/pages/caminho'
import PlanejamentoPage from '@/pages/planejamento'
import HistoricoPage from '@/pages/historico'
import MatrizPage from '@/pages/matriz'

// Itens da barra lateral, na ordem do DESIGN.md §5. "perfil" decide quem vê o item.
export const itensNavegacao = [
  { caminho: '/', rotulo: 'Painel', icone: LayoutDashboard, perfil: 'aluno' },
  { caminho: '/mapa', rotulo: 'Mapa', icone: Network, perfil: 'aluno' },
  { caminho: '/caminho', rotulo: 'Caminho de foco', icone: Target, perfil: 'aluno' },
  { caminho: '/planejamento', rotulo: 'Planejamento', icone: CalendarRange, perfil: 'aluno' },
  { caminho: '/historico', rotulo: 'Histórico', icone: FileText, perfil: 'aluno' },
  { caminho: '/matriz', rotulo: 'Matriz', icone: TableProperties, perfil: 'admin' },
]

/**
 * Protege um grupo de rotas por perfil.
 * - sem sessão (ou aluno inexistente) → /login
 * - admin em rota de aluno → /matriz; aluno em rota de admin → /
 * - aluno sem vínculo verificado → /vinculo (a menos que exigeVinculo = false)
 */
function RotaProtegida({ perfil, exigeVinculo = true }) {
  const perfilId = useStore((s) => s.sessao.perfilId)
  const aluno = useStore((s) => s.alunos[s.sessao.perfilId])
  const location = useLocation()

  const ehAdmin = perfilId === ADMIN.id
  if (!perfilId || (!ehAdmin && !aluno)) return <Navigate to="/login" replace state={{ de: location.pathname }} />
  if (perfil === 'aluno' && ehAdmin) return <Navigate to="/matriz" replace />
  if (perfil === 'admin' && !ehAdmin) return <Navigate to="/" replace />
  if (perfil === 'aluno' && exigeVinculo && !aluno.vinculoVerificado) return <Navigate to="/vinculo" replace />
  return <Outlet />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RotaProtegida perfil="aluno" exigeVinculo={false} />}>
        <Route path="/vinculo" element={<VinculoPage />} />
      </Route>

      <Route element={<RotaProtegida perfil="aluno" />}>
        <Route element={<AppLayout navegacao={itensNavegacao} />}>
          <Route path="/" element={<PainelPage />} />
          <Route path="/mapa" element={<MapaPage />} />
          <Route path="/caminho" element={<CaminhoPage />} />
          <Route path="/planejamento" element={<PlanejamentoPage />} />
          <Route path="/historico" element={<HistoricoPage />} />
        </Route>
      </Route>

      <Route element={<RotaProtegida perfil="admin" />}>
        <Route element={<AppLayout navegacao={itensNavegacao} />}>
          <Route path="/matriz" element={<MatrizPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
