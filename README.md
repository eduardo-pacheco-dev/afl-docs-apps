# AFL Engenharia - Apps

Aplicação web interna para cadastro e acesso rápido a aplicativos/URLs, construída com **Google Apps Script**, **Vue 3** e visual inspirado no **IBM Carbon Design System**.

## Funcionalidades

- **Listagem em grade** de apps com ícone (iniciais) e nome.
- **Pesquisa** por nome, URL ou descrição.
- **Cadastro e edição via modal** (nome, URL, descrição).
- **Persistência no Google Sheets**: os dados são gravados em uma planilha criada/reutilizada pelo script.
- **Compatibilidade com aba legada**: se existir a aba `URLs`, ela é renomeada para `APPS`.

## Estrutura

```text
.
├── .clasp.json        # Configuração do clasp (scriptId, rootDir)
├── appsscript.json    # Manifesto do Apps Script / Web App
├── Code.js            # Backend Apps Script (doGet + CRUD + Sheets)
└── index.html         # Frontend Vue 3 + estilos Carbon-inspired
```

## Tecnologias

- [Google Apps Script](https://developers.google.com/apps-script) (runtime V8)
- [Vue 3](https://vuejs.org/) (CDN)
- [IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans)
- [clasp](https://github.com/google/clasp) para deploy local/CI

## Como funciona o armazenamento

- Os registros são armazenados na aba **`APPS`** de uma planilha do Google Sheets.
- O ID da planilha é salvo em **Script Properties** na chave `URL_SPREADSHEET_ID`.
- Se a planilha configurada não estiver acessível, o script cria uma nova planilha chamada **"Cadastro de Apps - Dados"** e atualiza a propriedade.
- Campos por registro: `id`, `name`, `url`, `description`, `createdAt`, `updatedAt`.

## Configuração local

### Pré-requisitos

- Node.js e npm
- Conta Google com acesso ao Google Apps Script
- `clasp` instalado e autenticado

```bash
npm install -g @google/clasp
clasp login
```

### Vincular e enviar

1. Ajuste o `scriptId` em `.clasp.json` para o seu projeto Apps Script.
2. Envie os arquivos:

```bash
clasp push
```

## Deploy como Web App

1. No editor do Apps Script, vá em **Implantar > Nova implantação**.
2. Selecione o tipo **App da Web**.
3. Configure execução e acesso conforme sua necessidade.
4. Implante e use a URL gerada.

O manifesto atual (`appsscript.json`) define:

- `executeAs`: `USER_DEPLOYING`
- `access`: `DOMAIN`

Ajuste esses valores conforme a política de acesso desejada.

## Desenvolvimento

- Backend: editar `Code.js`
- Frontend: editar `index.html`
- Após alterações, executar `clasp push` para atualizar o script.

## Licença

Uso interno - AFL Engenharia.