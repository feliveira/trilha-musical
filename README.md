# Trilha Musical

Plataforma gamificada (estilo Duolingo) para estudar o método de música da igreja: trilha com 16 módulos, leitura de teoria interativa e exercícios com XP, ofensiva, estrelas e ranking.

**Stack:** Nuxt 4 (SPA + rotas `/api` serverless) · MongoDB Atlas · Vercel

## Rodando localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Sem `NUXT_MONGODB_URI`, os dados ficam em `.data/` (arquivo local) — bom para desenvolver.

> O Nuxt 4.6 recomenda Node 22+. Funciona no Node 20, mas mostra um aviso.

## MongoDB Atlas

1. Crie um cluster gratuito (M0) no [Atlas](https://cloud.mongodb.com).
2. Em **Database Access**, crie um usuário; em **Network Access**, libere `0.0.0.0/0` (necessário para a Vercel).
3. Em **Connect → Drivers**, copie a string de conexão.
4. Copie `.env.example` para `.env` e preencha `NUXT_MONGODB_URI`.

A coleção `users` e seus índices são criados automaticamente no primeiro acesso.

## Deploy na Vercel

1. Suba o projeto para um repositório no GitHub e importe na Vercel (o preset do Nuxt é detectado sozinho).
2. Em **Settings → Environment Variables**, adicione `NUXT_MONGODB_URI` (e opcionalmente `NUXT_MONGODB_DB`).
3. Faça o deploy. Em produção o MongoDB é obrigatório (o armazenamento local não persiste na Vercel).

## Adicionando conteúdo

O conteúdo fica em `app/data/`:

- `modulo-01.ts` … `modulo-16.ts` — teoria (seções e blocos) e banco de questões de cada módulo.
- `builder.ts` — atalhos para escrever conteúdo: `bank(n)` cria as questões já numeradas (`c` = múltipla escolha, com a **primeira** opção correta; `f` = completar a frase), e `n`, `r` e `bar` montam notas, pausas e barras.
- `modules.ts` — lista dos 16 módulos, nota mínima para liberar o próximo (`PASS_SCORE`) e questões por sessão.

Os 16 módulos seguem a ordem e o escopo das fases do MSA (Método Simplificado de Aprendizagem Musical), com textos, exemplos musicais e exercícios próprios. As fases 1 a 6 partiram do material do livro; as fases 7 a 16, dos resumos públicos por fase em msaccb.com.br.

**Tipos de bloco de teoria:** `p`, `def`, `tip`, `warn`, `wave`, `instruments`, `cards` (com som opcional), `staircase`, `octaves`, `staffAnatomy`, `staff` (pauta com notas) `clefs`, `h` (subtítulo), `figuresTable`, `chocolate`, `noteAnatomy`, `beams`, `rhythm` (trecho com figuras, fórmula e barras, tocável), `barlines`, `timeSig` e `pulse`.

**Tipos de questão:**

- `choice` — múltipla escolha; `answer` é o índice da opção correta (as opções são embaralhadas na tela). Aceita `visual` (pauta, figuras, trecho rítmico, fórmula de compasso, barra, partes da nota) e `optionVisuals` para opções desenhadas.
- `fill` — completar frase; use `___` para cada lacuna, `answers` na ordem e `distractors` como palavras extras.

As posições na pauta (`staff.notes`) contam de baixo para cima: `0` = 1ª linha, `1` = 1º espaço, `2` = 2ª linha … `8` = 5ª linha; negativos e valores acima de 8 usam linhas suplementares.

## Gamificação

- **XP:** 10 por acerto de primeira, +20 em lição perfeita, +15 na primeira leitura da teoria.
- **Nota/estrelas:** % de acertos de primeira. 60% = 1 estrela (libera o próximo módulo), 80% = 2, 100% = 3.
- **Ofensiva:** dias seguidos com pelo menos uma lição, leitura ou partida no Ensaio.
- **Ranking semanal:** soma o XP de segunda 00:00 a domingo 23:59 (horário de Brasília). Na virada da semana, quem terminou em 1º ganha uma vitória (fica no perfil) e o XP semanal de todos zera. O XP total nunca zera.
- **Nome no ranking:** cada aluno pode definir seu nome na tela de perfil (sem nome, usamos o início do e-mail).
- **Ensaio (`/ensaio`):** jogos que valem XP — Leitura relâmpago (notas na pauta em 60 s, claves de sol/fá/dó), Soma de figuras (som ou silêncio) Pares de figuras (nome, pausa ou número), Nome da escala (sustenidos ou bemóis) e Próximo acidente (qual sustenido/bemol entra na escala seguinte).
- Questões erradas voltam no fim da lição até serem acertadas (sem afetar a nota).
- Sequências de acertos, efeitos sonoros (podem ser silenciados) e confete.
- Atalhos no computador: teclas `1`–`4` escolhem a opção, `Enter` verifica/continua.

## Testar localmente sem o Atlas

Com o arquivo `.env` apontando para o Atlas, `npm run dev` usa o banco real. Para testar sem mexer nos dados reais, crie um `.env.offline` com `NUXT_MONGODB_URI=` (vazio) e rode:

```bash
npx nuxi dev --port 3001 --dotenv .env.offline
```

Os dados ficam em `.data/kv/` (ignorado pelo git).

## Som no iPhone

O iOS silencia o Web Audio quando a chave lateral está no modo silencioso. O app pede a sessão de áudio "playback" e mantém um áudio silencioso em loop enquanto a página está aberta, o que libera o som mesmo no silencioso. No perfil há um botão **Testar som** que mostra se o áudio foi liberado no aparelho.
