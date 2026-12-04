# Dados reais do BTI para o protótipo

Dados extraídos em 04/12/2026. Servem de base para o épico E2 (dados mockados): o app pode importar estes JSON direto ou convertê-los.

## Arquivos

| Arquivo | Conteúdo | Fonte |
| --- | --- | --- |
| `matrizes.json` | As 3 matrizes curriculares (geral, ênfase em Desenvolvimento de Software, ênfase em Computação), com regras de carga horária e a lista de componentes de cada uma (natureza e nível sugerido das obrigatórias) | PDFs "Dados da Estrutura Curricular" em `docs/` |
| `componentes.json` | Catálogo de 366 componentes (todos os das matrizes e do PES), com nome, carga horária, tipo, pré-requisitos, co-requisitos e equivalências | Página pública de cada componente no SIGAA |
| `pes.json` | Os campos do saber do PES (certificados), com carga horária mínima e componentes obrigatórios e optativos de cada um | https://portal.imd.ufrn.br/portal/ensino/pes |

## Formato

**Matriz** (`matrizes.json`, lista):

```json
{
  "id": "es",
  "nome": "BTI - Ênfase em Desenvolvimento de Software",
  "codigo": "02", "vigencia": "2019.1",
  "chMinima": 2600, "chObrigatoria": 2100, "chOptativaMinima": 360,
  "chComplementarMinima": 140, "chMaxEletivos": 240, "chMaxPeriodo": 480,
  "prazoSemestres": { "min": 7, "max": 10 },
  "componentes": [{ "codigo": "IMD0029", "natureza": "obrigatoria", "nivel": 3 }, { "codigo": "DIM0124", "natureza": "optativa" }]
}
```

**Componente** (`componentes.json`, lista):

```json
{
  "codigo": "IMD0033", "nome": "PROBABILIDADE", "ch": 60, "tipo": "módulo",
  "preRequisitos": { "op": "E", "args": ["IMD0024", { "op": "OU", "args": ["IMD1002", "IMD0019"] }] },
  "coRequisitos": null,
  "equivalencias": { "op": "OU", "args": ["DIM0132", "EST0322", { "op": "E", "args": ["EST0032", "EST0033"] }, "IMD1113"] },
  "idSigaa": "52664"
}
```

Os campos `preRequisitos`, `coRequisitos` e `equivalencias` são expressões: `null` (nenhum), um código (`"IMD0028"`) ou `{ "op": "E" | "OU", "args": [ ... ] }`, que pode se aninhar.

## Regras para o app

- **Pré-requisito cumprido:** um código da expressão conta como cumprido se o aluno foi aprovado nele **ou** em um componente equivalente. A equivalência vale nos dois sentidos: se A lista B em `equivalencias`, cursar B cumpre A e cursar A cumpre B. Uma equivalência com `E` (por exemplo, `EST0032 E EST0033`) só vale se o aluno cursou todos os componentes do grupo.
- **Códigos antigos:** muitas expressões citam códigos que não estão em nenhuma matriz (por exemplo, `IMD0019` ou `DIM0118`). São versões antigas, que ficam como alternativas `OU`. O app pode ignorar códigos que não existem no catálogo, desde que reste uma alternativa.
- **Única dependência fora da matriz:** EST0323 (obrigatória em Computação) exige MAT0311, que é cumprida pela equivalência com IMD0024 (Cálculo I).

## Lacunas conhecidas

- IMD0012 (Introdução às Técnicas de Programação, versão em bloco da ênfase em Desenvolvimento de Software): a página do SIGAA falha para blocos. Os pré-requisitos foram copiados de IMD1012, que o SIGAA lista como equivalente.
- DIM0109 e IMD0011 (optativas, blocos): sem requisitos obtidos.
- IMD0532, IMD0533 (Informática Educacional) e ITE0001, ITE0002, ITE0004 (pós-graduação): não aparecem na busca pública de graduação; ficam só com os dados do site do PES.
- PES: o campo "Sistemas de Informações Gerenciais" aparece no site (360h), mas sem estrutura curricular publicada.
