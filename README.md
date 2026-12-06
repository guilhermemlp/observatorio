# Observatório

Aplicativo pessoal, local-first e privado para registrar humor, energia, sono, pensamentos, comportamento, acontecimentos, anotações e informações de uso de medicações ao longo do tempo.

O objetivo é ajudar a observar padrões e mudanças individuais, sem diagnóstico, pontuação clínica, previsão de recaída ou recomendação de alteração terapêutica.

## Princípios

- Os registros ficam no armazenamento local do navegador (IndexedDB, com cópia legada em localStorage).
- Não exige conta e não envia os registros para um servidor.
- Os campos são opcionais; um registro parcial é válido.
- Os cinco blocos padrão são Humor, Energia e ativação, Sono, Pensamentos e cognição, e Comportamento e sociabilidade.
- Impulsividade e compulsividade e Recuperação são blocos opcionais.
- Dados ausentes não são interpretados como ausência de alterações.
- Referências individuais são descritivas e dependem de observações suficientes por dimensão.
- Acontecimentos, medicações e anotações são contexto; associação temporal não demonstra causalidade.
- Exportação e restauração são manuais. Limpar os dados do navegador pode apagar o histórico.

## Funcionalidades atuais

- Check-in diário modular, com edição e datas retroativas.
- Evolução com cobertura, distribuições de respostas e referências descritivas em construção.
- Caderno com anotações livres e acontecimentos.
- Cadastro de medicações, registros de uso e histórico de alterações de nome, dose e frequência.
- Arquivamento de medicações para preservar o histórico associado.
- Gravações serializadas no IndexedDB; a interface só confirma alterações após a persistência terminar.
- Exportação e restauração de backup JSON.
- Temas claro e escuro e navegação responsiva.
- Aplicativo instalável (PWA); o service worker armazena os arquivos da aplicação, não os dados pessoais.

## Desenvolvimento

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

A publicação é feita pelo serviço Static Site do Render conectado à branch `feature/early-warning-tracking`. Não existe backend de dados neste projeto.

## Dados e privacidade

Os dados pessoais são mantidos no dispositivo e no perfil do navegador em que foram registrados. Celular e computador não compartilham automaticamente os dados. Exporte backups periodicamente e guarde-os em local seguro. Um arquivo de backup contém informações pessoais e deve ser tratado como dado sensível.

## Limites

O Observatório é uma ferramenta de autorregistro. Não substitui avaliação, diagnóstico ou acompanhamento profissional. Os padrões exibidos não determinam causas e não recomendam mudanças de medicação.
