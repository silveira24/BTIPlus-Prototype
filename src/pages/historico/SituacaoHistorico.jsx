// E4: estado atual do histórico (última sincronização, aviso de desatualizado, resumo) e do consentimento.
import { useState } from 'react'
import { CalendarClock, ShieldCheck, ShieldOff, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ProgressBar } from '@/components/common'
import { aprovadasDoAluno, emAndamentoDoAluno, progressoAluno } from '@/lib/progresso'
import { formatarCH } from '@/lib/format'
import { infoSituacao } from '@/lib/status'
import { DIAS_DESATUALIZADO, diasDesde, formatarData, formatarDataHora } from './sincronizacao'

// Linha do resumo: ícone e cor da situação (DESIGN.md §2) + rótulo + quantidade
function Numero({ situacao, rotulo, valor, testid }) {
  const { icone: Icone, texto } = infoSituacao(situacao)
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <dt className="flex items-center gap-2 text-[15px] leading-6 text-foreground">
        <Icone className={situacao === 'andamento' ? 'size-4 text-imd-blue' : `size-4 ${texto}`} aria-hidden="true" />
        {rotulo}
      </dt>
      <dd className="text-[15px] leading-6 font-semibold tabular-nums text-foreground" data-testid={testid}>
        {valor}
      </dd>
    </div>
  )
}

export default function SituacaoHistorico({ aluno, catalogo, onRevogar }) {
  const [confirmandoRevogacao, setConfirmandoRevogacao] = useState(false)
  const dias = diasDesde(aluno.ultimaSincronizacao)
  const desatualizado = aluno.historico.length > 0 && (dias == null || dias > DIAS_DESATUALIZADO)
  const progresso = progressoAluno(aluno, catalogo)
  const reprovacoes = aluno.historico.filter((h) => h.situacao === 'reprovado').length

  return (
    <aside aria-labelledby="titulo-situacao" className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6" data-testid="situacao-historico">
      <h2 id="titulo-situacao" className="text-xl leading-7 font-semibold text-foreground">
        Situação do histórico
      </h2>

      <div className="flex items-start gap-3">
        <CalendarClock className="mt-0.5 size-5 shrink-0 text-imd-blue-mid" aria-hidden="true" />
        <div className="flex flex-col">
          <span className="text-[13px] leading-5 text-muted-foreground">Última sincronização</span>
          <span className="text-[15px] leading-6 font-medium text-foreground" data-testid="ultima-sincronizacao">
            {aluno.ultimaSincronizacao ? formatarData(aluno.ultimaSincronizacao) : 'Nunca sincronizado'}
          </span>
          {dias != null && (
            <span className="text-[13px] leading-5 text-muted-foreground tabular-nums">
              {dias === 0 ? 'hoje' : dias === 1 ? 'há 1 dia' : `há ${dias} dias`}
            </span>
          )}
        </div>
      </div>

      {desatualizado && (
        <div role="note" data-testid="aviso-desatualizado" className="flex items-start gap-3 rounded-md border border-warning/30 bg-warning-bg p-4 text-warning">
          <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <p className="text-[15px] leading-6 font-semibold">Histórico desatualizado</p>
            <p className="text-[13px] leading-5">
              {dias == null
                ? 'Não há registro de sincronização. Envie o PDF mais recente do SIGAA.'
                : `Faz mais de ${DIAS_DESATUALIZADO} dias desde o último envio. Envie o PDF mais recente do SIGAA para ver o progresso real.`}
            </p>
          </div>
        </div>
      )}

      <dl className="flex flex-col divide-y divide-border border-y border-border">
        <Numero situacao="aprovada" rotulo="Disciplinas aprovadas" valor={aprovadasDoAluno(aluno).size} testid="qtd-aprovadas" />
        <Numero situacao="andamento" rotulo="Em andamento" valor={emAndamentoDoAluno(aluno).length} testid="qtd-andamento" />
        <Numero situacao="reprovada" rotulo="Reprovações" valor={reprovacoes} testid="qtd-reprovadas" />
      </dl>

      <div className="flex flex-col gap-1.5" data-testid="percentual-atual" data-percentual={progresso.percentual}>
        <ProgressBar valor={progresso.percentual} rotulo="Conclusão do curso" />
        <span className="text-[13px] leading-5 text-muted-foreground tabular-nums" data-testid="ch-atual">
          {formatarCH(progresso.chTotal)} de {formatarCH(progresso.chMinima)} integralizadas
        </span>
      </div>

      <div className="flex flex-col gap-2 border-t border-border pt-5" data-testid="consentimento">
        {aluno.consentimentoLGPD ? (
          <>
            <span className="flex items-start gap-2 text-[15px] leading-6 text-foreground">
              <ShieldCheck className="mt-1 size-4 shrink-0 text-status-aprovada" aria-hidden="true" />
              <span>
                Consentimento LGPD aceito
                <span className="block text-[13px] leading-5 text-muted-foreground" data-testid="consentimento-data">
                  {aluno.consentimentoEm ? `em ${formatarDataHora(aluno.consentimentoEm)}` : 'antes deste protótipo registrar a data'}
                </span>
              </span>
            </span>
            <Button variant="outline" className="h-10 self-start" onClick={() => setConfirmandoRevogacao(true)}>
              <ShieldOff aria-hidden="true" />
              Revogar consentimento
            </Button>
          </>
        ) : (
          <span className="flex items-start gap-2 text-[15px] leading-6 text-muted-foreground">
            <ShieldOff className="mt-1 size-4 shrink-0" aria-hidden="true" />
            Consentimento LGPD não aceito. Novos envios estão bloqueados.
          </span>
        )}
      </div>

      <Dialog open={confirmandoRevogacao} onOpenChange={setConfirmandoRevogacao}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revogar consentimento?</DialogTitle>
            <DialogDescription className="text-[15px] leading-6">
              Sem o consentimento, você não poderá enviar um novo histórico até aceitar o termo de novo. Neste protótipo, o histórico
              já salvo continua no seu navegador; para apagá-lo, use “Restaurar dados de demonstração”.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" className="h-10">
                Manter consentimento
              </Button>
            </DialogClose>
            <Button
              variant="destructive"
              className="h-10"
              onClick={() => {
                onRevogar()
                setConfirmandoRevogacao(false)
              }}
            >
              Revogar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  )
}
