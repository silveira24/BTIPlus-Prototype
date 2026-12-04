// E4 (UC 03): termo de consentimento LGPD, aceito uma vez antes do primeiro envio.
import { Database, Lock, Monitor, ShieldCheck, Target, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

const ITENS = [
  {
    icone: Database,
    titulo: 'Quais dados',
    texto: 'As disciplinas do seu histórico do SIGAA: código, período, carga horária, média e situação (aprovado, reprovado ou em andamento).',
  },
  {
    icone: Target,
    titulo: 'Para quê',
    texto: 'Só para calcular seu progresso no curso, mostrar o que está liberado e ajudar no planejamento dos próximos semestres.',
  },
  {
    icone: Monitor,
    titulo: 'Onde ficam',
    texto: 'Neste protótipo, apenas no seu navegador (armazenamento local). Nenhum servidor recebe nem compartilha seus dados.',
  },
  {
    icone: Undo2,
    titulo: 'Seus direitos',
    texto: 'Você pode revogar o consentimento quando quiser, nesta mesma página. Sem ele, novos envios ficam bloqueados.',
  },
]

export default function TermoConsentimento({ onAceitar, revogado = false }) {
  return (
    <section
      aria-labelledby="titulo-termo"
      data-testid="termo-lgpd"
      className="flex flex-col gap-6 rounded-lg border border-border bg-card p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-imd-blue-50 text-imd-blue">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 id="titulo-termo" className="text-xl leading-7 font-semibold text-foreground">
            Termo de consentimento (LGPD)
          </h2>
          <p className="text-[15px] leading-6 text-muted-foreground">
            Antes de enviar seu histórico, precisamos da sua autorização para tratar seus dados acadêmicos. Você só aceita uma vez.
          </p>
        </div>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {ITENS.map(({ icone: Icone, titulo, texto }) => (
          <li key={titulo} className="flex items-start gap-3 rounded-md bg-panel p-4">
            <Icone className="mt-0.5 size-4 shrink-0 text-imd-blue-mid" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="text-[15px] leading-6 font-semibold text-foreground">{titulo}</span>
              <span className="text-[13px] leading-5 text-muted-foreground">{texto}</span>
            </div>
          </li>
        ))}
      </ul>

      {revogado && (
        <p className="flex items-start gap-2 rounded-md bg-imd-blue-50 px-3 py-2 text-[13px] leading-5 text-imd-blue">
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Você revogou o consentimento. O histórico já salvo continua abaixo, mas um novo envio só é possível depois de aceitar o
          termo de novo.
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] leading-5 text-muted-foreground">Protótipo acadêmico: nenhum dado sai do seu navegador.</p>
        <Button size="lg" className="h-11 text-[15px]" onClick={onAceitar}>
          <ShieldCheck aria-hidden="true" />
          Aceitar e continuar
        </Button>
      </div>
    </section>
  )
}
