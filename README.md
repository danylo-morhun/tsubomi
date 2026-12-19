# tsubomi

small web app for self-study with a mentor. it shows one task a day, copies a ready AI prompt
for it, tracks progress and lets the mentor review handed-in work.
it is made for the phone first and installs as a PWA. the interface is in Ukrainian.

tsubomi (蕾) means "bud". the bud on each week opens as the week's tasks get done.

## screens

| screen   | what it does                                                                 |
| :------- | :--------------------------------------------------------------------------- |
| today    | the first unfinished day: task, AI prompt to copy, mark as done              |
| weeks    | all weeks with progress, each week with its days, key terms and sources      |
| progress | done marks per day, percent per week and overall                             |
| hand-in  | a link to the work and a short comment; the mentor sets a status and replies |
| glossary | own terms with translation and explanation, week terms added in one tap      |
| check    | end-of-week questions: multiple choice with explanations and open answers    |
| mentor   | what was done this week, what waits for review, open answers                 |

## how it works

there are two accounts, a learner and a mentor, created by a seed script from env values.
there is no registration. the session lives in a sealed cookie, passwords are hashed with scrypt.
every API route checks the session and the role: the learner sees only their own data,
the mentor reads it and changes only review status and comment.

the course content is Markdown with frontmatter, read by Nuxt Content from a separate private
repository. this repository holds only the app. days and questions have stable ids in frontmatter,
so progress and answers stay linked when the text is edited.

## stack

Nuxt 4, TypeScript, Tailwind CSS 4, shadcn-vue, Nuxt Content, Nuxt Studio, Prisma 7, Postgres 18,
nuxt-auth-utils, zod. self-hosted as a Node server behind nginx.

## run locally

requires Node 24, pnpm 10 and Postgres 18.

```bash
pnpm install
createdb tsubomi
cp .env.example .env
pnpm db:migrate
pnpm db:seed
pnpm dev
```

the app runs on port 3000. `.env.example` lists every variable and what it is for.

| command          | what it does                         |
| :--------------- | :----------------------------------- |
| `pnpm lint`      | ESLint                               |
| `pnpm typecheck` | type check                           |
| `pnpm test`      | Vitest unit tests                    |
| `pnpm build`     | production build                     |
| `pnpm test:api`  | API tests against the build          |
| `pnpm test:e2e`  | Playwright flows, iPhone and desktop |

`test:api` and `test:e2e` run the production build against a throwaway database: run `pnpm build` first and set `TEST_DATABASE_URL` to a database whose name ends in `_test` (it is emptied on every run). `pnpm exec playwright install chromium webkit` once for e2e.

## deploy

self-hosted behind nginx, built on the server, deployed by hand from GitHub Actions.
templates and the steps are in [`deploy/`](deploy/README.md).

## license

MIT
