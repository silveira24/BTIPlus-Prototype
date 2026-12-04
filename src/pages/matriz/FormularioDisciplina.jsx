import { useMemo, useState } from 'react'
import { CircleX, RefreshCcw } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useStore } from '@/store'
import { FORMATO_CODIGO } from '@/store/slices/catalogo'
import { nomeMatriz } from '@/lib/format'
import CampoExpressao from './CampoExpressao'
import { analisarTextoExpressao, expressaoParaTexto } from './expressao'

const TIPOS = ['disciplina', 'módulo', 'bloco']
const NIVEIS = [1, 2, 3, 4, 5, 6, 7, 8]
const SEM_NIVEL = 'sem-nivel'

function estadoInicial(componente, entrada) {
  return {
    codigo: componente?.codigo ?? '',
    nome: componente?.nome ?? '',
    ch: componente?.ch != null ? String(componente.ch) : '',
    tipo: componente?.tipo ?? 'disciplina',
    natureza: entrada?.natureza ?? 'optativa',
    nivel: entrada?.nivel != null ? String(entrada.nivel) : SEM_NIVEL,
    pre: expressaoParaTexto(componente?.preRequisitos),
    co: expressaoParaTexto(componente?.coRequisitos),
  }
}

/**
 * Formulário de edição/inclusão de disciplina (Dialog).
 * @param {boolean} aberto
 * @param {Function} aoFechar
 * @param {'editar'|'incluir'} modo
 * @param {string} [codigo] disciplina editada (modo editar)
 * @param {string} matrizId matriz selecionada na tela
 * @param {Function} aoSalvar (codigo, modo) => void, chamado depois de gravar
 */
export default function FormularioDisciplina({ aberto, aoFechar, modo, codigo, matrizId, aoSalvar }) {
  return (
    <Dialog open={aberto} onOpenChange={(v) => !v && aoFechar()}>
      <DialogContent className="max-h-[92svh] gap-0 overflow-y-auto p-0 sm:max-w-2xl" data-testid="form-disciplina">
        {aberto && (
          <Conteudo key={`${modo}-${codigo}-${matrizId}`} modo={modo} codigo={codigo} matrizId={matrizId} aoFechar={aoFechar} aoSalvar={aoSalvar} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function Conteudo({ modo, codigo, matrizId, aoFechar, aoSalvar }) {
  const componentes = useStore((s) => s.catalogo.componentes)
  const matriz = useStore((s) => s.catalogo.matrizes[matrizId])
  const salvarComponente = useStore((s) => s.salvarComponente)
  const incluirComponente = useStore((s) => s.incluirComponente)

  const incluir = modo === 'incluir'
  const componente = incluir ? null : componentes[codigo]
  const entrada = incluir ? null : matriz?.componentes.find((m) => m.codigo === codigo)
  const [f, setF] = useState(() => estadoInicial(componente, entrada))
  const [tentou, setTentou] = useState(false)
  const [erroSalvar, setErroSalvar] = useState(null) // { erro, ciclo? }
  const mudar = (campo) => (valor) => {
    setF((atual) => ({ ...atual, [campo]: valor }))
    setErroSalvar(null)
  }

  const pre = useMemo(() => analisarTextoExpressao(f.pre, componentes), [f.pre, componentes])
  const co = useMemo(() => analisarTextoExpressao(f.co, componentes), [f.co, componentes])

  // Validação dos campos simples (mostrada depois da primeira tentativa, exceto o código)
  const codigoNormal = f.codigo.trim().toUpperCase()
  const erros = {}
  if (incluir) {
    if (!codigoNormal) erros.codigo = 'Informe o código.'
    else if (!FORMATO_CODIGO.test(codigoNormal)) erros.codigo = 'Use 3 letras e 4 números (ex.: IMD0101).'
    else if (componentes[codigoNormal]) erros.codigo = `Já existe a disciplina ${codigoNormal} no catálogo.`
  }
  if (!f.nome.trim()) erros.nome = 'Informe o nome.'
  const ch = Number(f.ch)
  if (!f.ch || !Number.isInteger(ch) || ch <= 0) erros.ch = 'Informe a carga horária em horas (número inteiro maior que zero).'
  else if (ch > 1000) erros.ch = 'Carga horária acima de 1.000h: confira o valor.'
  const temErro = Object.keys(erros).length > 0 || pre.erro || co.erro
  const mostrarCodigo = incluir && f.codigo.trim().length > 0

  function salvar(evento) {
    evento.preventDefault()
    setTentou(true)
    if (temErro) return
    const dados = { nome: f.nome, ch, tipo: f.tipo, preRequisitos: pre.expr, coRequisitos: co.expr }
    const naMatriz = { natureza: f.natureza, nivel: f.natureza === 'obrigatoria' && f.nivel !== SEM_NIVEL ? Number(f.nivel) : null }
    const r = incluir
      ? incluirComponente({ codigo: codigoNormal, ...dados }, matrizId, naMatriz)
      : salvarComponente(codigo, dados, { matrizId, ...naMatriz })
    if (!r.ok) {
      setErroSalvar(r)
      return
    }
    aoSalvar(incluir ? codigoNormal : codigo, modo)
  }

  if (!incluir && !componente) return null

  return (
    <form onSubmit={salvar} noValidate className="flex flex-col">
      <DialogHeader className="border-b border-border px-6 pt-6 pb-4">
        <DialogTitle className="text-xl leading-7 font-semibold">
          {incluir ? 'Incluir disciplina' : (
            <>Editar <span className="font-mono">{codigo}</span></>
          )}
        </DialogTitle>
        <DialogDescription>
          {incluir
            ? `A disciplina entra no catálogo e na matriz ${nomeMatriz(matrizId)}.`
            : 'As alterações valem para todos os alunos assim que você salvar.'}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-6 px-6 py-5">
        <fieldset className="grid gap-4 sm:grid-cols-[160px_1fr]">
          <legend className="sr-only">Dados da disciplina</legend>
          <Campo id="f-codigo" rotulo="Código" erro={(tentou || mostrarCodigo) && erros.codigo}>
            <Input
              id="f-codigo"
              value={incluir ? f.codigo : codigo}
              onChange={(e) => mudar('codigo')(e.target.value.toUpperCase())}
              readOnly={!incluir}
              disabled={!incluir}
              maxLength={7}
              placeholder="IMD0101"
              className="font-mono uppercase"
              aria-invalid={(tentou || mostrarCodigo) && erros.codigo ? true : undefined}
              autoComplete="off"
            />
          </Campo>
          <Campo id="f-nome" rotulo="Nome" erro={tentou && erros.nome}>
            <Input id="f-nome" value={f.nome} onChange={(e) => mudar('nome')(e.target.value)} aria-invalid={tentou && erros.nome ? true : undefined} autoComplete="off" />
          </Campo>
          <Campo id="f-ch" rotulo="Carga horária (h)" erro={tentou && erros.ch}>
            <Input
              id="f-ch"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={f.ch}
              onChange={(e) => mudar('ch')(e.target.value)}
              className="tabular-nums"
              aria-invalid={tentou && erros.ch ? true : undefined}
            />
          </Campo>
          <Campo id="f-tipo" rotulo="Tipo">
            <Select value={f.tipo ?? 'disciplina'} onValueChange={mudar('tipo')}>
              <SelectTrigger id="f-tipo" className="w-full sm:w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIPOS.map((t) => (
                  <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>
        </fieldset>

        <fieldset className="flex flex-col gap-3 rounded-lg border border-border p-4">
          <legend className="px-1 text-[15px] font-semibold text-foreground">Na matriz {nomeMatriz(matrizId)}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo id="f-natureza" rotulo="Natureza">
              <Select value={f.natureza} onValueChange={mudar('natureza')}>
                <SelectTrigger id="f-natureza" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="obrigatoria">Obrigatória</SelectItem>
                  <SelectItem value="optativa">Optativa</SelectItem>
                </SelectContent>
              </Select>
            </Campo>
            <Campo id="f-nivel" rotulo="Nível sugerido" ajuda={f.natureza === 'optativa' ? 'Optativas não têm nível.' : undefined}>
              <Select value={f.natureza === 'optativa' ? SEM_NIVEL : f.nivel} onValueChange={mudar('nivel')} disabled={f.natureza === 'optativa'}>
                <SelectTrigger id="f-nivel" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SEM_NIVEL}>Sem nível</SelectItem>
                  {NIVEIS.map((n) => (
                    <SelectItem key={n} value={String(n)}>{n}º nível</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Campo>
          </div>
        </fieldset>

        <CampoExpressao
          id="f-pre"
          rotulo="Pré-requisitos"
          valor={f.pre}
          aoMudar={mudar('pre')}
          analise={pre}
          componentes={componentes}
          vazio="Sem pré-requisitos: liberada desde o início."
        />
        <CampoExpressao
          id="f-co"
          rotulo="Co-requisitos"
          valor={f.co}
          aoMudar={mudar('co')}
          analise={co}
          componentes={componentes}
          vazio="Sem co-requisitos."
        />
      </div>

      {/* Rodapé fixo: o erro de salvamento (ex.: ciclo) fica sempre visível junto do botão */}
      <div className="sticky bottom-0 flex flex-col gap-3 border-t border-border bg-card px-6 py-4">
        {erroSalvar && (
          <div role="alert" data-testid="erro-salvar" className="flex items-start gap-3 rounded-lg bg-destructive px-4 py-3 text-primary-foreground">
            {erroSalvar.ciclo ? (
              <RefreshCcw className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            ) : (
              <CircleX className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            )}
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-[15px] leading-6 font-semibold">
                {erroSalvar.ciclo ? 'Dependência circular de pré-requisitos' : 'Não foi possível salvar'}
              </p>
              {erroSalvar.ciclo ? (
                <>
                  <p className="font-mono text-[15px] leading-6 font-semibold break-words">{erroSalvar.ciclo.join(' → ')}</p>
                  <p className="text-[13px] leading-5">
                    Uma disciplina não pode exigir, direta ou indiretamente, ela mesma. Remova um dos códigos do ciclo.
                  </p>
                </>
              ) : (
                <p className="text-[13px] leading-5">{erroSalvar.erro}</p>
              )}
            </div>
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={aoFechar}>Cancelar</Button>
          <Button type="submit" disabled={Boolean(pre.erro || co.erro)}>
            {incluir ? 'Incluir disciplina' : 'Salvar alterações'}
          </Button>
        </DialogFooter>
      </div>
    </form>
  )
}

function Campo({ id, rotulo, erro, ajuda, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>{rotulo}</Label>
      {children}
      {erro ? (
        <p className="text-[13px] leading-5 font-medium text-status-reprovada" role="alert">{erro}</p>
      ) : ajuda ? (
        <p className="text-[13px] leading-5 text-muted-foreground">{ajuda}</p>
      ) : null}
    </div>
  )
}
