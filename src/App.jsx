import { TooltipProvider } from '@/components/ui/tooltip'
import AppRoutes from '@/routes'

export default function App() {
  return (
    <TooltipProvider delayDuration={300}>
      <AppRoutes />
    </TooltipProvider>
  )
}
