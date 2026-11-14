# Dever de Casa — Claude na Prática

Wizard do dever de casa do workshop. Página estática (`index.html`) mais uma
função serverless que conversa com o Claude pra ajudar a pessoa a preencher
cada bloco.

## Como funciona
- `index.html`: o wizard inteiro, self-contained, sem build.
- `netlify/functions/especialista.mjs`: recebe a conversa de um bloco e chama o
  Claude (modelo Haiku). A chave fica na variável de ambiente `ANTHROPIC_API_KEY`,
  nunca no código.

## Publicar na Netlify
1. Netlify, Add new site, Import an existing project, GitHub, este repositório.
2. Build command vazio. Publish directory `.` (já vem no `netlify.toml`).
3. Em Site configuration, Environment variables, criar `ANTHROPIC_API_KEY` com a
   chave da conta Anthropic (console.anthropic.com).
4. Opcional: `ESPECIALISTA_OFF=1` desliga o especialista na hora, sem mexer no site.

## Custo
Roda no Claude Haiku, o modelo mais barato. O gasto fica na casa de centavos por
turma. Vale deixar um limite de gasto na conta Anthropic como teto de segurança.
