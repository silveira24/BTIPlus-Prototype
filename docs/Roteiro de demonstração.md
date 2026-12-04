# Roteiro de demonstração do BTI+

Para quem conduz a apresentação (08/12/2026). Duração: **cerca de 8 minutos** (5 no mínimo, cortando os passos marcados como *opcional*; 10 no máximo, com perguntas). Cobre os casos de uso UC 01 a UC 13 do [roadmap](Roadmap%20do%20protótipo%20BTI+.md).

O mesmo roteiro roda sozinho, do começo ao fim, no teste `e2e/e10-roteiro.spec.js` (`npm run test:roteiro` usa a build de produção). Se o teste passa, o roteiro funciona.

## Preparação (antes de a banca entrar)

1. Abra a versão publicada na Vercel em uma janela anônima, em tela cheia (F11), com zoom do navegador em 100%.
2. Na tela de entrada, clique em **Restaurar dados de demonstração** (no rodapé do cartão de entrada) e confirme em **Restaurar dados**. Isso apaga tudo o que foi feito em ensaios.
3. Deixe aberta a tela de entrada. Tenha à mão qualquer arquivo PDF (serve para o atestado de matrícula).
4. Feche abas e notificações. Se for projetar, teste antes a resolução do projetor (o layout funciona de 390px a 1440px ou mais).

## Blocos e tempos

| Bloco | O que mostra | Casos de uso | Tempo |
| --- | --- | --- | --- |
| 1 | Login encenado e primeiro acesso da Ana | UC 01, UC 02 | 1 min |
| 2 | Consentimento, envio do histórico e painel saindo do vazio | UC 03, UC 04, UC 05 | 1 min 30 s |
| 3 | Bruno: painel, equivalência e mapa | UC 05, UC 06 | 1 min 30 s |
| 4 | Bruno: planejamento com regras | UC 09, UC 10, UC 11 | 1 min 30 s |
| 5 | Administrador muda a matriz e o aluno vê | UC 12, UC 13 | 1 min |
| 6 | Bruno: caminho de foco, comparação e troca de ênfase | UC 07, UC 08 | 1 min 30 s |
| 7 | Carla: plano que conclui o curso | UC 09 | 30 s |

## Passo a passo

### Bloco 1. Entrada e vínculo (1 min)

1. **Clique** em **Entrar com conta institucional**.
   **Fale:** "O BTI+ usaria a conta institucional da UFRN. No protótipo, a autenticação é encenada: não pedimos senha."
2. Na lista de contas, **clique** em **Ana Beatriz Souza Lima**.
   **Fale:** "A Ana está no primeiro semestre e entra pela primeira vez. O sistema pede o atestado de matrícula para confirmar que ela é do BTI."
3. *(Opcional, caso de erro)* **Clique** na área **Escolher arquivo PDF**, escolha qualquer PDF, **marque** "Demonstração: simular atestado de outro curso" e **clique** em **Enviar atestado e verificar**.
   **Fale:** "Se o atestado for de outro curso, a consulta ao SIGAA falha e nada é liberado." Depois **clique** em **Tentar com outro arquivo**.
4. Escolha o PDF de novo (sem marcar a opção) e **clique** em **Enviar atestado e verificar**. Espere as etapas (leitura, consulta ao SIGAA, vínculo confirmado).
5. **Clique** em **Ir para o painel**.

### Bloco 2. Histórico e painel (1 min 30 s)

6. **Mostre** o painel vazio.
   **Fale:** "Sem histórico, o painel não inventa números: ele explica o que falta e leva ao envio."
7. **Clique** em **Enviar histórico**. No termo de consentimento (LGPD), **clique** em **Aceitar e continuar**.
   **Fale:** "O termo é aceito uma vez e pode ser revogado nesta mesma página."
8. **Clique** em **Carregar histórico de exemplo**. Enquanto as etapas rodam: "Lemos o código de autenticação, validamos no SIGAA e extraímos as disciplinas."
9. No resumo, **aponte** o percentual antes (0%) e depois, e as 12 disciplinas novas. **Clique** em **Confirmar sincronização**.
   **Fale:** "Nada é gravado antes de o aluno revisar."
10. **Clique** em **Ver painel**. **Aponte** os 8% de conclusão, a carga horária por tipo e a grade por nível com uma cor e um ícone por situação.

### Bloco 3. Bruno: painel e mapa (1 min 30 s)

11. **Clique** em **Trocar perfil** (canto superior direito) e entre como **Bruno Henrique Carvalho**.
    **Fale:** "O Bruno está no meio do curso, na ênfase em Desenvolvimento de Software, e segue o certificado de Inteligência Artificial."
12. **Aponte** o aviso laranja **Seu histórico pode estar desatualizado** (última sincronização em agosto).
13. Na grade, no 2º nível, **clique** em **IMD0012** (selo "por equivalência (IMD1012)").
    **Fale:** "Ele cursou o código novo, IMD1012, e o sistema reconhece a equivalência: a disciplina conta como aprovada." **Feche** o painel lateral (X).
14. Na barra lateral, **clique** em **Mapa**. **Clique** no nó **DIM0516** (Métodos Formais, bloqueada, no 7º nível).
    **Fale:** "Ao clicar numa bloqueada, o aluno vê exatamente o que falta: DIM0505. E a cadeia mostra que ela depende de IMD0038, que ele está cursando agora."

### Bloco 4. Bruno: planejamento (1 min 30 s)

15. **Clique** em **Planejamento** e depois em **Adicionar semestre** (cria 2027.1).
16. Na lista **Disciplinas disponíveis**, **clique** no **+** de **DIM0614** (Programação Distribuída).
    **Fale:** "A inclusão é recusada e a mensagem diz o que falta: IMD0043 antes de 2027.1."
17. **Clique** em **Sugerir próximo semestre**. O semestre fica com 480h.
18. **Clique** no **+** de **DIM0548** (Engenharia de Linguagens).
    **Fale:** "O limite de 480h por semestre é da matriz. O sistema não deixa passar e explica a conta."
19. *(Opcional)* Recarregue a página (F5): "O plano fica salvo."

### Bloco 5. Administrador (1 min)

20. **Clique** em **Trocar perfil** e entre como **Administrador**.
    **Fale:** "O Diretório Acadêmico mantém a matriz."
21. Em **Matriz**, escolha **Ênfase em Desenvolvimento de Software**. Busque **DIM0125**, abra o menu **⋯** da linha, **Editar**, troque o nome para **BANCO DE DADOS RELACIONAIS** e **Salvar alterações**.
22. Busque **DIM0516**, menu **⋯**, **Arquivar** e confirme em **Arquivar disciplina**.
    **Fale:** "Arquivar não apaga: a disciplina sai das matrizes e pode ser desarquivada. O formulário também impede pré-requisito circular." *(Opcional: mostre o erro de ciclo pondo `IMD0012 OU IMD0039` nos pré-requisitos de IMD0029.)*
23. **Clique** em **Trocar perfil** e entre como **Bruno**. **Aponte** na grade o novo nome de DIM0125 (5º nível) e que DIM0516 sumiu do 7º nível.

### Bloco 6. Bruno: caminho de foco (1 min 30 s)

24. **Clique** em **Caminho de foco**. Nos certificados, **marque** **Comparar** em **Inteligência Artificial** e em **Ciência de Dados** e **clique** em **Comparar** na barra que aparece.
    **Fale:** "A comparação mostra a carga que falta, as obrigatórias de cada um e as disciplinas em comum, em azul: IMD3002, IMD3003, IMD1112 e IMD1113. Fazer as duas juntas sai mais barato."
25. Em **Ênfase em Computação**, **clique** em **Escolher esta ênfase**.
    **Fale:** "Antes de trocar, o aviso mostra o impacto: o que passa a faltar e o que deixa de faltar, e que o planejamento será revalidado." **Clique** em **Trocar ênfase**.
26. **Clique** em **Painel**: a matriz agora é a de Computação, com o marcador da ênfase CC nas disciplinas.

### Bloco 7. Carla (30 s)

27. **Clique** em **Trocar perfil** e entre como **Carla Menezes Duarte** (85% concluído).
28. **Clique** em **Planejamento**.
    **Fale:** "A Carla está perto do fim. O plano dela para 2027.1 cobre todas as obrigatórias e o mínimo de optativas: o sistema confirma que o plano conclui o curso em 2027.1."

Encerramento: "Tudo o que vimos roda no navegador, com dados de exemplo e as matrizes reais do BTI."

## Plano B

- **Algo saiu do esperado** (uma tela com dados de ensaio, um clique errado): na barra lateral, **Restaurar dados de demonstração** → **Restaurar dados**. Volta para a entrada com os dados originais; retome do bloco em que estava (a Ana volta a pedir o vínculo, o Bruno e a Carla entram direto).
- **Restaurar no meio do roteiro:** os blocos 3, 4, 6 e 7 não dependem dos anteriores. Só o bloco 5 (reflexo no Bruno) e o 6 (troca de ênfase) mudam dados que outros blocos usam; se precisar repetir, restaure antes do bloco 3.
- **A página ficou em branco ou travou:** recarregue (F5). Os dados ficam no navegador e sobrevivem ao recarregamento; qualquer rota (por exemplo `/planejamento`) abre direto.
- **Sem internet ou a Vercel fora do ar:** rode localmente com `npm install && npm run build && npx vite preview` e abra `http://localhost:4173`. A única dependência externa é a fonte Hind (sem ela, o texto cai para a fonte do sistema).
- **Pouco tempo:** pule os passos *opcionais*, o bloco 5 (cite que o administrador edita a matriz) e a troca de ênfase do passo 25.
