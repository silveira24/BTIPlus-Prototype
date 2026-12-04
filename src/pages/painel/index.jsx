// Placeholder criado pelo E1 — a página de verdade é do E5.
// A "prévia dos componentes comuns" serve de referência visual e pode ser apagada pelo E5.
import { BookOpenCheck, Construction, GraduationCap } from 'lucide-react'
import { CourseCard, EmptyState, PageHeader, PathChip, ProgressBar, StatCard, StatusBadge } from '@/components/common'
import { ORDEM_SITUACOES } from '@/lib/status'
import { formatarCH } from '@/lib/format'
import { useAlunoAtivo } from '@/store'

export default function PainelPage() {
  const aluno = useAlunoAtivo()

  return (
    <>
      <PageHeader titulo={`Olá, ${aluno?.nome.split(' ')[0] ?? 'aluno'}`} descricao="Seu progresso no curso em um só lugar." />
      <EmptyState icone={Construction} titulo="Em construção" descricao="Esta tela será implementada no E5." />

      <section aria-labelledby="previa" className="flex flex-col gap-4">
        <h2 id="previa" className="text-xl leading-7 font-semibold">Prévia dos componentes comuns</h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard rotulo="Conclusão do curso" valor="53%" contexto="1.380 de 2.600h" icone={GraduationCap} progresso={53} />
          <StatCard rotulo="Obrigatórias" valor={formatarCH(900)} contexto="de 1.260h" icone={BookOpenCheck} />
          <StatCard rotulo="Optativas" valor={formatarCH(420)} contexto="de 1.200h" />
          <StatCard rotulo="Complementares" valor={formatarCH(60)} contexto="de 140h" />
        </div>

        <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
          <ProgressBar valor={53} rotulo="Conclusão do curso" />
          <ProgressBar
            max={2600}
            rotulo="Carga horária por tipo"
            textoValor="1.380 de 2.600h"
            formatarSegmento={formatarCH}
            segmentos={[
              { valor: 900, rotulo: 'Obrigatórias' },
              { valor: 420, rotulo: 'Optativas' },
              { valor: 60, rotulo: 'Complementares' },
            ]}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {ORDEM_SITUACOES.map((s) => (
            <StatusBadge key={s} situacao={s} />
          ))}
          <StatusBadge situacao="aprovada" porEquivalencia="MAT0311" />
          <PathChip caminho="es" />
          <PathChip caminho="cc" />
          <PathChip caminho="pes" rotulo="Inteligência Artificial" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <CourseCard codigo="IMD0029" nome="ESTRUTURA DE DADOS BÁSICAS I" ch={60} nivel={3} tipo="obrigatoria" situacao="aprovada" caminho="es" onClick={() => {}} />
          <CourseCard codigo="IMD0024" nome="CÁLCULO I" ch={60} nivel={1} tipo="obrigatoria" situacao="aprovada" porEquivalencia="MAT0311" />
          <CourseCard codigo="IMD3002" nome="INTRODUÇÃO À INTELIGÊNCIA ARTIFICIAL" ch={60} tipo="optativa" situacao="bloqueada" caminho="pes" />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {ORDEM_SITUACOES.map((s) => (
            <CourseCard key={s} compacto codigo="IMD0030" nome="LINGUAGEM DE PROGRAMAÇÃO I" ch={60} situacao={s} />
          ))}
        </div>
      </section>
    </>
  )
}
