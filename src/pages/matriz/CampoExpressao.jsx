import { AlertTriangle, CircleX } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { tituloCaixa } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * Campo de texto para uma expressão de requisito, com validação em tempo real e prévia legível.
 * @param {string} id
 * @param {string} rotulo
 * @param {string} valor texto da expressão
 * @param {Function} aoMudar (texto) => void
 * @param {{expr, erro, desconhecidos}} analise resultado de analisarTextoExpressao
 * @param {object} componentes catálogo indexado por código
 * @param {string} [vazio] texto da prévia quando não há requisito
 */
export default function CampoExpressao({ id, rotulo, valor, aoMudar, analise, componentes, vazio = 'Sem requisitos.' }) {
  const idAjuda = `${id}-ajuda`
  const idMsg = `${id}-msg`
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{rotulo}</Label>
      <Input
        id={id}
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        placeholder="Ex.: IMD0029 E (IMD0030 OU DIM0120)"
        className="font-mono text-[13px] md:text-[13px]"
        spellCheck={false}
        autoComplete="off"
        aria-invalid={analise.erro ? true : undefined}
        aria-describedby={`${idAjuda} ${idMsg}`}
      />
      <p id={idAjuda} className="text-[13px] leading-5 text-muted-foreground">
        Use os códigos com <strong className="font-medium">E</strong>, <strong className="font-medium">OU</strong> e parênteses. E vale antes de OU.
      </p>

      <div id={idMsg} aria-live="polite" className="flex flex-col gap-2">
        {analise.erro && (
          <p
            className="flex items-start gap-2 rounded-md bg-destructive px-3 py-2 text-[13px] leading-5 text-primary-foreground"
            data-testid={`${id}-erro`}
          >
            <CircleX className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>Expressão inválida: {analise.erro}</span>
          </p>
        )}
        {!analise.erro && analise.desconhecidos.length > 0 && (
          <p
            className="flex items-start gap-2 rounded-md bg-warning-bg px-3 py-2 text-[13px] leading-5 text-warning"
            data-testid={`${id}-aviso`}
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              Fora do catálogo: <span className="font-mono font-medium">{analise.desconhecidos.join(', ')}</span>. Esses códigos
              ficam como alternativas antigas e não aparecem para os alunos.
            </span>
          </p>
        )}
      </div>

      {!analise.erro && (
        <div className="rounded-md border border-border bg-panel/60 px-3 py-2" data-testid={`${id}-previa`}>
          <p className="mb-1 text-[13px] leading-5 font-medium text-muted-foreground">Prévia</p>
          {analise.expr == null ? (
            <p className="text-[13px] leading-5 text-muted-foreground">{vazio}</p>
          ) : (
            <NoExpressao expr={analise.expr} componentes={componentes} raiz />
          )}
        </div>
      )}
    </div>
  )
}

// Nó da prévia: código com nome, ou grupo "todas de" / "uma de"
function NoExpressao({ expr, componentes, raiz = false }) {
  if (typeof expr === 'string') {
    const c = componentes[expr]
    return (
      <span className="flex min-w-0 items-baseline gap-2 text-[13px] leading-5">
        <span className={cn('shrink-0 font-mono font-medium', c ? 'text-foreground' : 'text-warning')}>{expr}</span>
        <span className={cn('min-w-0 truncate', c ? 'text-foreground' : 'text-warning')}>
          {c ? tituloCaixa(c.nome) : 'fora do catálogo'}
          {c?.arquivada ? ' (arquivada)' : ''}
        </span>
      </span>
    )
  }
  const todas = expr.op === 'E'
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', !raiz && 'border-l-2 border-imd-blue-light pl-3')}>
      <span className="text-[13px] leading-5 font-semibold text-imd-blue-dark">
        {todas ? 'Cursar todas:' : 'Cursar ao menos uma:'}
      </span>
      <ul className="flex min-w-0 flex-col gap-1 pl-1">
        {expr.args.map((a, i) => (
          <li key={i} className="min-w-0">
            <NoExpressao expr={a} componentes={componentes} />
          </li>
        ))}
      </ul>
    </div>
  )
}
