# Amparo

Diário pessoal, local e privado para acompanhar **humor, energia, sono e impulsos** — feito
para pessoas neurodivergentes que já se cansaram de apps que cobram, pontuam e julgam.

> Não é ferramenta de diagnóstico, produtividade ou "correção" de comportamento.
> É um lugar para observar a própria vida e, se quiser, levar o que você viu para uma conversa
> clínica.

## O que tem

| Tela | O que faz |
| --- | --- |
| Hoje | Check-in de **1 toque** (cinco rostos) e detalhamento só se você quiser: energia, sono, impulso e nota |
| Minha semana | Uma página com os últimos 7 dias, pronta para **imprimir ou salvar em PDF** e levar ao profissional |
| Padrões | Humor por dia, médias de 14 dias, contextos e dias com a mensagem lida |
| Acompanhar | Sinais diários de humor/sono/energia/pensamento, eventos antes-durante-depois, histórico de medicamentos e comparação descritiva entre duas janelas de 7 dias |
| Diário | Busca, filtro por humor, edição e exclusão em dois passos |
| Jornada | Contador calmo de recuperação, "só por hoje", marcos e ciclos preservados (opcional) |
| Mensagem | Leitura diária de recuperação (365 textos offline), quando você quiser usar |
| Ajustes | Exportação JSON, importação de backup sem duplicar e apagamento definitivo |

## Princípios

- **Ausente é `null`**, nunca zero — dias sem registro ficam em branco, não viram queda.
- **Impulso ≠ comportamento**: a escala mede a intensidade do desejo, não o que foi feito.
- **Sem streaks punitivas**: recomeçar preserva o histórico; nenhum dia "perdido".
- **Sem diagnóstico**: nenhuma tela rotula estado clínico; padrões são descritivos.
- **Local-first**: tudo no `localStorage` deste aparelho, funciona offline, sem conta.
- **Acompanhamento descritivo**: tendências não são diagnósticos, alertas clínicos nem prova de causalidade; dados ausentes não são tratados como zero.
- **Um campo já basta**: o app nunca pede mais do que você tem para dar naquele momento.

## Instalar no celular

1. Abra o endereço do app no navegador (Chrome, Safari ou Edge).
2. Menu → **"Adicionar à tela inicial"** / **"Instalar app"**.
3. Pronto: abre em tela cheia, funciona offline e os dados ficam no aparelho.

Exporte um backup em **Ajustes → Exportar meus dados** de vez em quando. Se você limpar os dados
do navegador, os registros somem — o `localStorage` não é backup.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + build de produção
npm run preview  # confere o build
```

## Publicar

O deploy é automático pelo GitHub Actions a cada push na `main`. Na primeira vez:

1. Crie o repositório no GitHub e faça o push.
2. Em **Settings → Pages**, escolha **Source: GitHub Actions**.
3. O app fica em `https://<usuario>.github.io/amparo/`.

Os caminhos são relativos (`base: './'`), então funciona igual em domínio próprio ou subpasta.

## Privacidade

Nenhum dado sai do aparelho. Não há conta, servidor, analytics ou chamada externa. As 365 leituras
são embutidas no build. O service worker guarda apenas os arquivos do app, nunca os seus registros.

## Estado

**v0.3** — primeira versão pensada para ser usada por outras pessoas. O que não entra agora está em
[`IDEIAS.md`](IDEIAS.md), com data, para não virar escopo no meio do caminho.

> Ferramenta de autorregistro. Não substitui avaliação, diagnóstico ou tratamento profissional.
> Em situação de risco, procure ajuda imediata (no Brasil: CVV 188, 24h).
