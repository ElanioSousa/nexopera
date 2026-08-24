# NexOpera

Sistema de gestão de chamados (tickets) construído com React, Tailwind CSS e Framer Motion.

## Stack

- **React 19** + **TypeScript**
- **Vite** — build tool
- **Tailwind CSS v4** — estilização
- **Framer Motion** — animações
- **SWR** — cache e data fetching (substituto do react-query)
- **Recharts** — gráficos do dashboard
- **React Router** — rotas
- **Lucide React** — ícones

## Começando

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173`

### Credenciais de demonstração

| Papel | E-mail | Senha |
|-------|--------|-------|
| Administrador | `admin@nexopera.com` | `admin123` |

Você também pode criar uma conta pela página `/register`.

## Tema Claro e Escuro

O sistema possui **modo claro e escuro** com alternância em tempo real.

- **Botão de alternância** no header (ícone de sol/lua), aplicável em todas as páginas do sistema.
- **Persistência**: a escolha fica salva em `localStorage` (`nexopera_theme`).
- **Detecção automática**: sem preferência salva, usa `prefers-color-scheme` do navegador.
- **Implementação**: variáveis semânticas CSS (`--nex-bg`, `--nex-surface`, `--nex-border`, `--nex-text`...) que alternam via `[data-theme="dark"|"light"]` no `<html>`. Os utilitários Tailwind (`bg-nex-card`, `text-nex-text`, etc.) resolvem automaticamente para o tema ativo.
- **Sem flash**: o tema é aplicado em `main.tsx` antes da primeira renderização.

## Autenticação e Segurança

- **Login/Cadastro** com sessão persistida em `localStorage` (token aleatório de 256 bits).
- **Senhas** armazenadas com hash **SHA-256 + salt** (Web Crypto API).
- **Timeout de sessão**: logout automático após **30 minutos de inatividade** (eventos de teclado, mouse, toque e scroll).
- **Medidor de força de senha** em tempo real no cadastro e na troca de senha (valida comprimento, maiúsculas, minúsculas, números e especiais).
- **Rotas protegidas**: `/dashboard`, `/chamados/*`, `/perfil` etc. exigem autenticação (`RequireAuth`).
- **CSP (Content-Security-Policy)** injetada no build de produção.
- **Headers de segurança** no servidor de desenvolvimento (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`).
- **Validação de entrada**: e-mail, senha mínima de 8 caracteres, confirmação de senha, mensagens de erro sem vazar detalhes sensíveis.
- **Token de sessão** enviado como `Authorization: Bearer <token>` nas chamadas de API.
- **Central de Segurança** no perfil com resumo das proteções ativas.
- Senha trocável em **Meu Perfil**.

## Ambientes

O projeto usa variáveis de ambiente do Vite para alternar entre localhost e produção sem alterar código.

| Arquivo | Uso |
|---------|-----|
| `.env.development` | Desenvolvimento local (`npm run dev`) |
| `.env.production` | Build de produção (`npm run build`) |
| `.env.example` | Template — copie e ajuste conforme necessário |

### Variáveis

```env
VITE_API_URL=http://localhost:3000/api   # URL da API
VITE_APP_ENV=development                  # Ambiente
VITE_APP_NAME=NexOpera                    # Nome da app
```

- **Dev:** `VITE_API_URL` aponta para `localhost:3000/api`
- **Prod:** `VITE_API_URL` aponta para `https://api.nexopera.com.br/api`

Altere `.env.production` com a URL real quando for deployar. **Nunca** commite segredos em `.env` — eles já estão no `.gitignore`.

> **Nota sobre segurança em produção:** além do CSP injetado no build, configure os headers de segurança no servidor/edge de hospedagem (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`) e sirva a aplicação exclusivamente via HTTPS.

## Estrutura

```
src/
├── auth/              # AuthContext, auth-service (login/registro/sessão), RequireAuth
├── components/
│   ├── dashboard/     # Cards e gráficos
│   ├── layout/        # Sidebar, Header, DashboardLayout, AuthLayout
│   ├── tickets/       # Tabela de chamados
│   └── ui/            # Button, Badge, Card, Logo
├── config/            # env.ts — configuração de ambiente
├── data/              # Mock data e ticket-store (persistência em localStorage)
├── hooks/             # Hooks SWR (useDashboard, useTickets)
├── lib/               # API client (com token), SWR provider, utilitários
├── pages/             # Todas as páginas
└── types/             # TypeScript types
```

## Rotas

| Rota | Página | Protegida |
|------|--------|-----------|
| `/` | Landing page | — |
| `/login` | Login | — |
| `/register` | Cadastro | — |
| `/dashboard` | Painel principal | ✅ |
| `/chamados/meus` | Meus chamados | ✅ |
| `/chamados/todos` | Todos os chamados | ✅ |
| `/chamados/novo` | Abrir chamado | ✅ |
| `/chamados/:id` | Detalhe do chamado | ✅ |
| `/base-conhecimento` | Base de conhecimento | ✅ |
| `/clientes` | Clientes/usuários | ✅ |
| `/relatorios` | Relatórios e indicadores | ✅ |
| `/configuracoes` | Configurações | ✅ |
| `/integracoes` | Integrações | ✅ |
| `/perfil` | Meu perfil | ✅ |
| `*` | 404 | — |

## Scripts

```bash
npm run dev       # Servidor de desenvolvimento
npm run build     # Build de produção
npm run preview   # Preview do build
npm run lint      # Linter (oxlint)
```

## Conectando à API

Os dados são simulados com mocks e `localStorage` (`ticket-store`). Quando a API estiver pronta, substitua os mocks em `src/hooks/useDashboard.ts` pelos endpoints reais. O `fetcher` em `src/lib/api.ts` já usa `VITE_API_URL` automaticamente e envia o token de sessão.

```typescript
// Antes (mock)
useSWR('/dashboard/stats', () => mockFetcher(mockDashboardStats))

// Depois (API real)
useSWR('/dashboard/stats')  // SWR usa o fetcher global automaticamente
```