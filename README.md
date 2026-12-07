# Observatório

Aplicativo pessoal, local-first e privado para acompanhar humor, energia, sono, pensamentos, comportamento e sociabilidade, impulsividade e compulsividade (opcional), recuperação (opcional), acontecimentos, anotações, medicações e ciclo menstrual (opcional).

O objetivo é ajudar a observar padrões e mudanças individuais e organizar informações para conversas com profissionais. O Observatório não faz diagnóstico, não prevê recaídas e não recomenda alterações terapêuticas.

## Princípios

- Os registros ficam no armazenamento local do navegador (IndexedDB); não são enviados para o Render ou GitHub Pages.
- Não exige conta e não sincroniza automaticamente entre dispositivos ou navegadores.
- Os campos são opcionais; um registro parcial é válido.
- Os cinco blocos padrão são Humor, Energia e ativação, Sono, Pensamentos e cognição, e Comportamento e sociabilidade.
- Impulsividade e compulsividade, Recuperação e Ciclo menstrual são módulos opcionais.
- Dados ausentes não são interpretados como ausência de alterações.
- Referências individuais são descritivas, dependem de observações suficientes e não representam um estado ideal.
- Acontecimentos, medicações e anotações são contexto; associação temporal não demonstra causalidade.
- Exportação e restauração de backup são manuais. Limpar os dados do navegador pode apagar o histórico.

## Funcionalidades

- Check-in diário modular, com edição e datas retroativas.
- Evolução com cobertura, distribuições de respostas, comparação temporal e referências individuais descritivas.
- Visão conjunta de registros, acontecimentos e alterações de cadastro de medicações, sem inferência causal.
- Caderno com anotações livres e acontecimentos contextualizados.
- Cadastro de medicações, registros de uso e histórico de alterações de nome, dose e frequência.
- Módulo opcional de ciclo menstrual, com campos descritivos e exportação própria.
- Backup JSON com validação e restauração manual.
- Exportação CSV dos registros diários e do ciclo menstrual.
- Temas claro e escuro, navegação responsiva e aplicativo instalável (PWA).

## Publicação

O mesmo código-fonte da branch `main` é publicado em dois destinos:

- **Render:** serviço Static Site conectado ao repositório e à branch `main`.
- **GitHub Pages:** publicação automatizada pelo workflow `.github/workflows/deploy.yml` em cada push na `main`.

As publicações hospedam a aplicação, não os registros pessoais. O conteúdo registrado no navegador não é compartilhado entre o endereço do Render e o GitHub Pages.

## Desenvolvimento

```bash
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

## Dados e privacidade

Os dados pessoais ficam no dispositivo e no perfil do navegador em que foram registrados. Celular e computador não compartilham automaticamente os dados. Exporte backups periodicamente e guarde-os em local seguro. Um arquivo de backup pode conter informações pessoais e deve ser tratado como dado sensível.

O service worker armazena arquivos da aplicação para permitir carregamento e uso offline; ele não armazena os registros pessoais.

## Limites

O Observatório é uma ferramenta de autorregistro. Não substitui avaliação, diagnóstico ou acompanhamento profissional. Os padrões exibidos não determinam causas e não recomendam mudanças de medicação.
