# AgentReady — Deploy na Vercel

## Estrutura do projeto

```
agentready-vercel/
├── index.html          ← frontend (a página inteira do MVP)
├── api/
│   ├── fetch-site.js    ← busca o HTML real do site, sem CORS
│   └── analyze.js       ← chama a API do Claude com a chave protegida
├── package.json
└── .gitignore
```

## Passo a passo — sem instalar nada no computador

### 1. Criar o repositório no GitHub

1. Acesse [github.com/new](https://github.com/new)
2. Dê um nome ao repositório, ex: `agentready-mvp`
3. Deixe **Public** ou **Private** (sua escolha) e clique em **Create repository**
4. Na página do repositório recém-criado, clique em **uploading an existing file**
5. Arraste estes arquivos e pastas:
   - `index.html`
   - a pasta `api/` (com `fetch-site.js` e `analyze.js` dentro)
   - `package.json`
   - `.gitignore`
6. Clique em **Commit changes**

### 2. Conectar o repositório na Vercel

1. Acesse [vercel.com/new](https://vercel.com/new)
2. Clique em **Import Git Repository** e selecione o repositório `agentready-mvp`
3. Não precisa mudar nenhuma configuração de build — a Vercel detecta automaticamente que `index.html` é estático e que tudo em `api/` são funções serverless
4. **Antes de clicar em Deploy**, expanda **Environment Variables**

### 3. Configurar a chave da API do Claude

1. Em **Environment Variables**, adicione:
   - **Name**: `ANTHROPIC_API_KEY`
   - **Value**: sua chave da API (começa com `sk-ant-...`)
   - Você pode gerar uma chave em [console.anthropic.com](https://console.anthropic.com/settings/keys)
2. Clique em **Add**
3. Clique em **Deploy**

### 4. Pronto

Em ~30 segundos a Vercel te dá uma URL pública, tipo `agentready-mvp.vercel.app`. Abra essa URL — agora as análises vão usar:

- `/api/fetch-site` para buscar o HTML real do site (rodando no servidor, sem CORS, sem proxy de terceiro)
- `/api/analyze` para chamar o Claude com a chave protegida (o navegador nunca vê a chave)

## Atualizando o projeto depois

Toda vez que você quiser mudar algo:
1. Edite o arquivo direto no GitHub (clique no arquivo → ícone de lápis → editar → **Commit changes**)
2. A Vercel detecta o commit automaticamente e refaz o deploy em segundos — não precisa fazer nada manual

## Variável de ambiente — caso precise editar depois

Se precisar trocar a chave da API depois do primeiro deploy:
1. No painel da Vercel, abra o projeto
2. Vá em **Settings → Environment Variables**
3. Edite o valor de `ANTHROPIC_API_KEY`
4. Vá em **Deployments**, abra os "..." do último deploy e clique em **Redeploy** (variáveis de ambiente só entram em vigor depois de um novo deploy)
