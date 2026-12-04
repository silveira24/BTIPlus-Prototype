import { cn } from '@/lib/utils'

// Gradiente da nova marca do IMD (DESIGN.md §2, token imd-gradient), como classes Tailwind.
// Vertical (180deg): fundo da tela de login. Horizontal (90deg): faixa de 4px no topo da barra lateral.
export const GRADIENTE_IMD =
  'bg-[linear-gradient(180deg,#034EA2_0%,#0350A4_42%,#0357A9_59%,#0264B3_73%,#0276C1_84%,#018CD4_93%,#00A1E4_100%)]'
export const GRADIENTE_IMD_HORIZONTAL =
  'bg-[linear-gradient(90deg,#034EA2_0%,#0350A4_42%,#0357A9_59%,#0264B3_73%,#0276C1_84%,#018CD4_93%,#00A1E4_100%)]'

// Marca do app: "BTI" em Hind 700 imd-blue + "+" em imd-cyan (sem logotipo desenhado)
export default function Marca({ className }) {
  return (
    <span className={cn('text-2xl leading-none font-bold tracking-tight text-imd-blue select-none', className)} aria-label="BTI+">
      BTI<span className="text-imd-cyan">+</span>
    </span>
  )
}
