// E4 Histórico acadêmico (UC 03, UC 04): consentimento LGPD, envio simulado do PDF do SIGAA,
// revisão das alterações e histórico atual. Ao confirmar, a store é atualizada e o painel,
// o mapa e o planejamento passam a usar o histórico novo.
import { FileSearch } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/common'
import { useAlunoAtivo, useStore } from '@/store'
import EnvioHistorico from './EnvioHistorico'
import SituacaoHistorico from './SituacaoHistorico'
import TabelaHistorico from './TabelaHistorico'
import TermoConsentimento from './TermoConsentimento'

export default function HistoricoPage() {
  const aluno = useAlunoAtivo()
  const catalogo = useStore((s) => s.catalogo)
  const aceitarConsentimento = useStore((s) => s.aceitarConsentimento)
  const revogarConsentimento = useStore((s) => s.revogarConsentimento)

  if (!aluno) return null
  const temHistorico = aluno.historico.length > 0

  return (
    <>
      <PageHeader
        titulo="Histórico acadêmico"
        descricao="Envie seu histórico do SIGAA para manter o progresso, o mapa e o planejamento atualizados."
      />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        {aluno.consentimentoLGPD ? (
          <EnvioHistorico key={aluno.id} aluno={aluno} />
        ) : (
          <TermoConsentimento
            onAceitar={() => aceitarConsentimento(aluno.id)}
            revogado={Boolean(aluno.consentimentoRevogadoEm)}
          />
        )}
        <SituacaoHistorico aluno={aluno} catalogo={catalogo} onRevogar={() => revogarConsentimento(aluno.id)} />
      </div>

      <section aria-labelledby="titulo-historico-atual" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="titulo-historico-atual" className="text-xl leading-7 font-semibold text-foreground">
            Histórico atual
          </h2>
          <p className="text-[15px] leading-6 text-muted-foreground">
            {temHistorico
              ? 'Disciplinas registradas na última sincronização, do período mais recente para o mais antigo.'
              : 'Ainda não há disciplinas registradas.'}
          </p>
        </div>
        {temHistorico ? (
          <TabelaHistorico historico={aluno.historico} catalogo={catalogo} />
        ) : (
          <EmptyState
            icone={FileSearch}
            titulo="Nenhum histórico enviado"
            descricao={
              aluno.consentimentoLGPD
                ? 'Envie o PDF do seu histórico (ou carregue o de exemplo) para ver suas disciplinas aqui.'
                : 'Aceite o termo de consentimento e envie o PDF do seu histórico para ver suas disciplinas aqui.'
            }
          />
        )}
      </section>
    </>
  )
}
