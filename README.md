# RFC Lens — laboratório offline de triagem de filas

Aplicação local e interativa para praticar **triagem inicial orientativa** de exemplos de tRFC e filas qRFC, inspirados conceitualmente nas transações SAP **SM58, SMQ1 e SMQ2**. O laboratório ajuda a organizar sinais, perguntas e encaminhamentos — não a executar operações no SAP.

> **Escopo e segurança:** este projeto é demonstrativo, funciona com um conjunto fixo de dados inventados e não se conecta ao SAP, a serviços externos ou a qualquer ambiente corporativo. Não há ações de reprocessamento, desbloqueio, alteração ou exclusão.

## O que dá para explorar

- 12 registros totalmente fictícios, distribuídos entre SM58 (tRFC), SMQ1 (outbound) e SMQ2 (inbound).
- Busca por identificador, fila, sistema, destino, status e outros campos; filtros por origem, prioridade e idade; atalhos para críticos e eventos com idade ≥ 1 hora.
- Ordenação orientada à exploração: prioridade ilustrativa e idade do exemplo.
- Painel de contexto com metadados fictícios, verificações não destrutivas e uma sugestão de encaminhamento para discussão.
- Layout responsivo, navegação por teclado, rótulos acessíveis, estados vazios, foco visível e respeito à preferência por movimento reduzido.
- Servidor local sem dependências, limitado a `127.0.0.1`; cabeçalho de segurança bloqueia conexões externas feitas pela página.

## Executar localmente

Requer Node.js 18 ou superior. Não é necessário `npm install` e não há dependências de runtime ou build.

```bash
node server.mjs
```

Se preferir, com npm instalado, também funciona `npm start`. Abra `http://127.0.0.1:3000` no navegador. O servidor atende somente na interface de loopback deste computador. Para encerrar, use `Ctrl+C` no terminal em que o servidor está rodando.

A busca também pode ser focada pelo atalho `/` quando o foco estiver fora de um campo de entrada. Use `Tab` para navegar pelos controles e `Enter` ou `Espaço` para acioná-los.

## Testes

```bash
node --test
```

Com npm instalado, também use `npm test`. Os testes usam o test runner nativo do Node (`node:test`) e cobrem combinação de filtros, limite de idade, ordenação, resumo, validação da triagem, limites de segurança, formatação de idade e integridade básica do dataset.

## Como interpretar a triagem

As prioridades dos exemplos estão **definidas diretamente no dataset para fins didáticos**. Não são calculadas a partir de regras universais, não constituem classificação automática de incidentes e não representam severidade real, SLA, causa-raiz ou impacto de negócio. As orientações são perguntas e verificações gerais para apoiar a conversa entre Basis, integração, aplicação e área funcional. Contexto autorizado e procedimentos vigentes da organização sempre prevalecem.

Estados e mensagens (por exemplo, `SYSFAIL`, `READY` e `EXECUTED`) são rótulos de demonstração. Seu significado e suas implicações dependem da tecnologia, release, configuração e contexto do sistema real. A idade de uma fila ou uma mensagem isolada não basta para concluir que há impacto nem que uma nova tentativa é segura.

**Não use este laboratório para decidir ou executar reprocessamento.** Nenhuma interface do projeto instrui uma repetição automática, e o app não tem integração para fazê-lo. Nunca insira dados reais, credenciais, nomes de clientes, identificadores produtivos ou conteúdo confidencial.

## Estrutura

```text
.
├── index.html          # interface do laboratório
├── styles.css          # tema responsivo e acessível
├── server.mjs          # servidor estático local, sem bibliotecas externas
├── src/
│   ├── app.js           # interface, filtros e eventos de interação
│   ├── core.js          # funções puras de busca, resumo e triagem
│   └── data.js          # dataset fictício e estático
└── tests/
    └── core.test.js    # testes automatizados
```

## Créditos e uso em portfólio

Projeto conceitual de portfólio, criado com auxílio de inteligência artificial. A inspiração é conceitual; não é produto oficial SAP, extensão, integração, reprodução fiel de telas SAP nem ferramenta operacional. Os dados e cenários foram inventados para esta demonstração. O projeto não documenta incidentes reais nem comprova experiência do autor em qualquer cenário nele representado.

## English — brief overview

**RFC Lens** is a local, offline learning demo for initial, non-destructive triage of fictional RFC queue examples conceptually inspired by SAP SM58, SMQ1 and SMQ2. It includes search, filters, sample scenarios and cautious investigation prompts. It does **not** connect to SAP or external services and cannot reprocess, unlock, edit or delete queues. All records are invented. This conceptual portfolio project was created with AI assistance and is not evidence of real production work or an official SAP product.

Run with Node.js 18+: `npm start`, then open `http://127.0.0.1:3000`. Run checks with `npm test`.

## Licença

Nenhuma licença de código aberto foi declarada neste repositório.
