# Accountability Web

Interface web do sistema de prestação de contas desenvolvido pela **Domani Tech**. Permite que usuários criem, submetam e acompanhem prestações de contas, visualizem revisões com análise de documentos por IA, gerenciem projetos, categorias e suporte — tudo integrado ao backend via REST.

> **Backend:** [UnerDarks/accountability-api](https://github.com/UnerDarks/accountability-api)

---

## Sumário

- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Módulos](#módulos)
- [Rotas da Aplicação](#rotas-da-aplicação)
- [Pré-requisitos](#pré-requisitos)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Executando Localmente](#executando-localmente)
- [Autenticação e Sessão](#autenticação-e-sessão)
- [Estrutura de Pastas](#estrutura-de-pastas)

---

## Tecnologias

| Categoria | Tecnologia |
|-----------|-----------|
| Framework | Next.js 16 (App Router) |
| Linguagem | TypeScript 5.9 |
| UI Base | @base-ui/react 1.2 (sem Radix) |
| Estilização | Tailwind CSS 4 |
| Estado servidor | TanStack Query v5 |
| Estado cliente | Zustand 5 |
| Formulários | React Hook Form 7 + Zod v4 |
| HTTP | Axios 1.x (com interceptor de refresh token) |
| Tabelas | TanStack Table v8 |
| Gráficos | Recharts 2.x |
| Ícones | Lucide React + React Icons |
| Notificações | Sonner |
| Build | pnpm + Next.js Turbopack |

---

## Arquitetura

```
┌──────────────────────────────────────────────────────────┐
│                   Browser (Next.js App)                   │
│                                                           │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  App Router — layouts e páginas (RSC + Client)      │ │
│  └──────────────────────┬──────────────────────────────┘ │
│                         │                                 │
│  ┌──────────────────────▼──────────────────────────────┐ │
│  │         Módulos (feature-based)                     │ │
│  │  hooks/queries → TanStack Query → Axios             │ │
│  │  hooks/mutations → optimistic updates               │ │
│  │  services → chamadas REST tipadas                   │ │
│  └──────────────────────┬──────────────────────────────┘ │
└─────────────────────────┼────────────────────────────────┘
                          │ REST / JSON
┌─────────────────────────▼────────────────────────────────┐
│              accountability-api (Spring Boot)             │
└──────────────────────────────────────────────────────────┘
```

### Fluxo de autenticação

```
POST /auth/sign-in
  → Salva accessToken (cookie, 15 min) + refreshToken (cookie, 7 dias)
  → Axios interceptor injeta Bearer token em todas as requisições

401 em qualquer request
  → interceptor pausa a fila de requests
  → POST /auth/refresh → novo accessToken
  → reexecuta requests da fila com o novo token
  → se refresh falhar → clearSession() + redirect /auth/sign-in
```

---

## Módulos

A aplicação é organizada em **módulos de negócio** independentes dentro de `modules/`:

| Módulo | Responsabilidade |
|--------|-----------------|
| `accountability` | Listagem e criação de prestações de contas; modelos e queries |
| `accountability-details` | Detalhes de uma prestação: visão geral, documentos, pastas, configurações, histórico, comentários, workflow |
| `admin` | Painel administrativo: usuários, roles, solicitações de acesso, auditoria |
| `analysis` | Ciclo de revisão de documentos com IA: aprovação, flags, reconciliação, risk score |
| `auth` | Autenticação: login, cadastro, setup de senha, admin OTP, stores de UI |
| `categories` | Categorias de despesa compartilhadas |
| `dashboard` | Cards de métricas e prestações recentes |
| `documents` | Gerenciamento de documentos e templates personalizados |
| `help` | Central de ajuda: artigos, tickets de suporte e chat com IA |
| `notifications` | Notificações in-app em tempo real |
| `projects` | Projetos vinculados a prestações de contas |
| `reports` | Relatórios agregados e exportação |
| `settings` | Configurações de perfil e preferências do usuário |

---

## Rotas da Aplicação

### Área do usuário — `/app`

| Rota | Descrição |
|------|-----------|
| `/app/dashboard` | Visão geral: métricas, prestações recentes, gráficos |
| `/app/accountability` | Lista de prestações de contas do usuário |
| `/app/accountability/[id]` | Detalhes: overview, documentos, pastas, workflow, comentários, histórico, configurações |
| `/app/analysis` | Lista de revisões disponíveis |
| `/app/analysis/[id]` | Revisão de documentos com flags, reconciliação e risk score |
| `/app/projects` | Lista e gerenciamento de projetos |
| `/app/categories` | Categorias de despesa |
| `/app/documents` | Gerenciamento de documentos e templates |
| `/app/reports` | Relatórios e exportações |
| `/app/notifications` | Central de notificações |
| `/app/help` | Central de ajuda com artigos e suporte por ticket |
| `/app/help/[id]` | Detalhe do ticket de suporte |
| `/app/settings` | Configurações de perfil |

### Área administrativa — `/admin`

| Rota | Descrição |
|------|-----------|
| `/admin/users` | CRUD de usuários + atribuição de roles |
| `/admin/roles` | Gerenciamento de roles e permissões |
| `/admin/audit` | Log de auditoria com filtros por ação, entidade e data |
| `/admin/integrations` | Integrações externas (Google Cloud, RabbitMQ, etc.) |
| `/admin/help` | Gerenciamento de artigos da central de ajuda |
| `/admin/help/[id]` | Gestão de tickets de suporte (admin) |

### Área pública — `/auth`

| Rota | Descrição |
|------|-----------|
| `/auth/sign-in` | Login com e-mail e senha |
| `/auth/sign-up` | Solicitação de acesso ao sistema |
| `/auth/setup-password` | Definição de senha no primeiro acesso |
| `/auth/admin` | Login administrativo com OTP |

---

## Pré-requisitos

- **Node.js 20+**
- **pnpm 9+**
- **accountability-api** rodando localmente ou em container (veja o backend)

---

## Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto com as seguintes variáveis:

| Variável | Descrição |
|----------|-----------|
| `NEXT_PUBLIC_API_URL` | URL base da API (ex.: `http://localhost:8080`) |

> O Axios usa `NEXT_PUBLIC_API_URL` como `baseURL`. O prefixo `NEXT_PUBLIC_` é obrigatório para expor a variável ao cliente.

---

## Executando Localmente

### 1. Clone e instale as dependências

```bash
git clone <repo-url>
cd next-app2
pnpm install
```

### 2. Configure as variáveis de ambiente

```bash
echo "NEXT_PUBLIC_API_URL=http://localhost:8080" > .env.local
```

### 3. Suba o backend

```bash
# No repositório do backend:
docker-compose up -d
```

### 4. Execute o servidor de desenvolvimento

```bash
pnpm dev
```

A aplicação estará disponível em `http://localhost:3000`.

> **Turbopack** é ativado automaticamente pelo script `dev`. Builds de produção usam o compilador padrão do Next.js (`pnpm build`).

---

## Autenticação e Sessão

- **Access token** armazenado em cookie com TTL de 15 minutos.
- **Refresh token** armazenado em cookie separado com TTL de 7 dias.
- O interceptor do Axios (`lib/axios.ts`) trata o refresh silencioso: requests 401 ficam em fila enquanto um novo token é obtido e são reexecutados em seguida.
- Logout limpa ambos os cookies e redireciona para `/auth/sign-in`.

---

## Estrutura de Pastas

```
next-app2/
├── app/
│   ├── (private)/
│   │   ├── admin/          # Rotas administrativas
│   │   └── app/            # Rotas do usuário
│   └── (public)/
│       └── auth/           # Rotas de autenticação
├── components/
│   ├── app/                # Componentes globais (Navbar, Sidebar, NotificationBell…)
│   └── ui/                 # Primitivos de UI (Button, Input, Select, Table…)
├── lib/
│   ├── axios.ts            # Instância Axios com interceptor de refresh token
│   └── cookies.ts          # Helpers de leitura/escrita de cookies
├── modules/
│   ├── accountability/
│   ├── accountability-details/
│   ├── admin/
│   ├── analysis/
│   ├── auth/
│   ├── categories/
│   ├── dashboard/
│   ├── documents/
│   ├── help/
│   ├── notifications/
│   ├── projects/
│   ├── reports/
│   └── settings/
└── utils/
    ├── format-bytes.ts
    ├── format-date.ts
    └── cn.ts               # Utilitário clsx + tailwind-merge
```

Cada módulo segue a convenção:

```
modules/<feature>/
├── components/             # Componentes exclusivos do módulo
├── hooks/
│   ├── queries/            # TanStack Query (useQuery)
│   └── mutations/          # TanStack Query (useMutation)
├── model/                  # Tipos de domínio (frontend)
├── schemas/                # Schemas Zod para formulários
└── services/               # Chamadas REST tipadas (Axios)
```
