import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useStore } from '@/store'

// Botão "Restaurar dados de demonstração" com confirmação (ação destrutiva → Dialog)
export default function RestaurarDadosDialog({ className }) {
  const [aberto, setAberto] = useState(false)
  const resetDemo = useStore((s) => s.resetDemo)
  const navigate = useNavigate()

  function confirmar() {
    resetDemo()
    setAberto(false)
    navigate('/login', { replace: true })
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className={className}>
          <RotateCcw aria-hidden="true" />
          Restaurar dados de demonstração
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Restaurar dados de demonstração?</DialogTitle>
          <DialogDescription>
            Todas as alterações feitas neste navegador (históricos, planejamentos, caminhos de foco e edições da matriz)
            serão apagadas e os dados originais voltarão. Você voltará para a tela de entrada.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button variant="destructive" onClick={confirmar}>
            Restaurar dados
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
