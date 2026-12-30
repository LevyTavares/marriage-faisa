# Nossa Meta 2027

Aplicativo para Isaías e Fabíola acompanharem juntos a meta de guardar R$ 10.000 em 2027 para o noivado e o casamento.

## Configuração local

1. Copie a connection string do Neon para `DATABASE_URL` em `.env.local`. Essa variável é usada exclusivamente pelas funções serverless; não use o prefixo `VITE_`.
2. Execute [`db/schema.sql`](./db/schema.sql) e depois [`db/seed.sql`](./db/seed.sql) no SQL Editor do Neon. O seed pode ser executado novamente sem duplicar os marcos existentes.
3. Instale dependências com `npm install` e inicie o Vite com `npm run dev`.

As rotas `/api/deposits` e `/api/milestones` são funções serverless da Vercel. Para desenvolvimento local dessas rotas, use a CLI da Vercel (`vercel dev`).

## Deploy na Vercel

Importe o projeto e mantenha o build command `npm run build` e o diretório de saída `dist`. Configure `DATABASE_URL` nas Environment Variables da Vercel para cada ambiente (Development, Preview e Production) e faça um novo deploy após salvar. Não publique a connection string no código ou em variáveis `VITE_*`.
