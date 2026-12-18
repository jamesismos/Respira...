<p align="center"><img src="public/icons/icon-192.png" width="96" alt="Ícone do Respira"></p>

# Respira

**Uma vontade de cada vez.** Aplicativo gratuito para apoiar pessoas que desejam parar de fumar, com ferramentas de acompanhamento pessoal e apoio no momento da vontade.

[Abrir o aplicativo](https://respirabr.vercel.app) · [Reportar um problema](https://github.com/jamesismos/Respira.../issues) · [Histórico de alterações](CHANGELOG.md)

## O que você encontra

- Contador desde o último cigarro, estimativas de economia e cigarros evitados.
- SOS Vontade com respiração guiada e ações curtas.
- Diário de gatilhos, humor e intensidade da vontade; registro de recaídas sem apagar o histórico.
- Progresso, sequências, marcos, edição do perfil e backup/restauração em JSON.
- Instalação como PWA, recursos offline conforme o cache e lembrete diário opcional.
- Orientação para encontrar apoio profissional gratuito.

## Tecnologias

Next.js, React, TypeScript, Tailwind CSS, Serwist e Vitest. O aplicativo é local-first: o progresso é mantido no navegador.

## Privacidade e limites

Não há conta, backend para dados de usuário ou sincronização em nuvem. Perfil, registros de tabagismo, gatilhos, recaídas, humor e progresso permanecem no armazenamento local. O Vercel Web Analytics é utilizado para métricas de navegação e pode registrar páginas acessadas, origem de acesso e informações agregadas do visitante; os caminhos podem indicar que a pessoa acessou uma ferramenta de cessação. Não há eventos personalizados configurados.

Exporte um backup antes de trocar de navegador, dispositivo ou domínio. Guarde o arquivo em local privado. Notificações são opcionais e dependem da permissão e do navegador; sem push remoto, não há garantia de lembrete com o aplicativo totalmente fechado. A disponibilidade offline também depende do cache.

**Respira não substitui acompanhamento profissional de saúde.** Consulte as orientações do [INCA](https://www.gov.br/inca/pt-br/assuntos/causas-e-prevencao-do-cancer/tabagismo/como-parar-de-fumar) e da [SES-MG](https://www.saude.mg.gov.br/vidasaudavel/tabagismo/).

## Desenvolvimento local

Requisitos: Node.js 24 ou versão compatível com Next.js.

```bash
npm ci
npm run dev
```

Abra http://localhost:3000.

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

Testes automatizados cobrem cálculos, persistência e migração, datas, backup, SOS, onboarding e metadados PWA. Instalação, offline e notificações também precisam de validação em dispositivos reais.

## Desenvolvimento assistido por IA

Projeto independente conduzido por James Oliveira, com apoio de ferramentas de inteligência artificial para pesquisa, definição de requisitos, implementação, investigação de problemas e documentação. O processo envolve direcionamento humano, formulação de prompts, avaliação crítica das respostas, testes e revisão das soluções geradas.

A utilização de IA é parte do método de desenvolvimento, não uma substituição da verificação técnica.

## Manutenção

Projeto independente de James Oliveira. Sugestões e relatos de problemas são bem-vindos por meio das issues; não envie informações pessoais ou de saúde. O apoio ao projeto é opcional e está disponível nas configurações do app.

## Licença

O código está sob a [licença MIT](LICENSE).
