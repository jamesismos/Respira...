# AGENTS.md — Respira

> Guia para agentes de IA e ferramentas de codificação automática.
> Leia PRODUCT_MEMORY.md antes de qualquer implementação.

---

## Sobre o projeto

Respira é uma PWA Next.js 16 + TypeScript + TailwindCSS.
App local para parar de fumar. Sem backend de dados do usuário. Sem login. Analytics de navegação limitado ao Vercel Web Analytics, sem eventos personalizados e sem envio de dados de tabagismo.

---

## Comandos essenciais

```bash
# Instalação reproduzível
npm ci

# Desenvolvimento
npm run dev

# Qualidade e build
npm run lint
npx tsc --noEmit
npm test
npm audit --audit-level=high
npm run build
```

---

## Arquitetura

```
src/
  app/           ← rotas Next.js (App Router)
  components/    ← componentes reutilizáveis
  lib/           ← lógica de negócio e utilitários
  types/         ← tipos TypeScript globais
  data/          ← dados estáticos (frases, gatilhos, doação)
public/
  icons/         ← ícones do app
  manifest.json  ← PWA manifest
```

---

## Regras obrigatórias para agentes

1. **Não criar integrações externas além do Vercel Web Analytics aprovado.** O app é local-first; nunca enviar perfil, gatilhos, recaídas, humor, progresso ou conteúdo do armazenamento local para serviços externos.
2. **Não instalar Firebase, Supabase, Auth.js ou similares.**
3. **Não instalar outros analytics ou tracking.** O único permitido é `@vercel/analytics`, limitado a visualizações de página; não adicionar eventos personalizados.
4. **Não mostrar doação fora das Configurações.**
   - Proibido: Home, SOS, Recaída, Onboarding, qualquer modal de momento vulnerável.
   - Permitido: `/settings` (rodapé discreto) e `/settings/donate`.
5. **Não usar linguagem de culpa.** Recaída = evento, não fracasso.
6. **Não prometer cura nem resultado médico individual.**
   - Errado: "Seu corpo já recuperou X"
   - Certo: "Melhorias comuns após parar de fumar"
7. **Todo acesso a dados passa por `src/lib/storage.ts`.**
   - Proibido: `localStorage.setItem(...)` em componente diretamente.
8. **A tela SOS é prioridade de qualidade máxima.**
9. **Recaída preserva histórico.** Nunca deletar dados anteriores.
10. **MVP 1.0 = modo "parar de vez" apenas.** Modo "reduzir" é v1.1.
11. **Notificações são opt-in e locais.** Não prometer entrega quando o app estiver totalmente fechado sem push/backend.

---

## Padrão de commits

Commits pequenos, naturais, incrementais. Mistura de português e inglês.

```
✨ add onboarding flow inicial
🎨 ajusta cores do SOS button
fix: contador de tempo não atualizava no background
feat: exportar backup em JSON
📝 docs: adiciona README e PRODUCT_MEMORY
refactor: separa lógica de storage em lib/storage.ts
chore: configura Serwist, manifest e service worker
🔥 SOS flow completo com timer e respiração guiada
feat(relapse): preserva histórico ao reiniciar contador
style: ajusta espaçamento da home no mobile
```

---

## Stack

| O que | Como |
|---|---|
| Framework | Next.js 16 App Router |
| Linguagem | TypeScript strict |
| Estilo | TailwindCSS |
| Dados | localStorage → `src/lib/storage.ts` |
| PWA | manifest.json + @serwist/next + Serwist worker em src/app/sw.ts |
| Métricas | Vercel Web Analytics (`@vercel/analytics`), apenas visualizações de página |
| Ícones | lucide-react |
| QR Code | qrcode.react |
| Backend | ❌ nenhum |

---

## Tipos principais

```typescript
UserProfile     ← dados do usuário (cigarros/dia, preço, último cigarro...)
CravingLog      ← log de vontade (gatilho, intensidade, resistiu?)
RelapseLog      ← log de recaída (o que aconteceu, humor, automático?)
AppSettings     ← configurações (tema, onboarding completo)
AppData         ← estrutura completa para backup
```

---

## Referência rápida de telas

| Rota | Tela |
|---|---|
| `/` | Redirect → onboarding ou home |
| `/onboarding` | Configuração inicial |
| `/home` | Home principal e registro de recaída (modal) |
| `/sos` | SOS Vontade (core feature) |
| `/triggers` | Diário de gatilhos |
| `/progress` | Progresso |
| `/settings` | Configurações |
| `/settings/donate` | Apoiar o projeto (discreto) |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
