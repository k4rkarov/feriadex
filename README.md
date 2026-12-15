
<h1 align=center><img src="apps/web/public/images/logo.png" width="50%"></h1>

O Feriadex encontra os **melhores dias para tirar férias**: emenda feriados e
fins de semana para você descansar o máximo de dias seguidos gastando o mínimo
de dias de trabalho. O nome junta *feriado* e *index*.

Feito primeiro para o Brasil (pt-BR) e pensado para crescer para outros
países. **Só front-end:** um site estático, sem servidor — os feriados são
calculados ou vêm embutidos no site, e todo o cálculo roda no navegador.

## O que ele faz

- Escolha o **regime** (chave CLT), o **estado** e a **cidade** (com busca,
  sem diferenciar acentos), sua **semana de trabalho** e o **período de busca**
  (datas sempre em `DD/MM/AAAA`, digitadas ou pelo calendário; até 2 anos).
- Veja o **contador de feriados** ao vivo — Nacionais · Estaduais ·
  Municipais · Facultativos · Meus feriados. Cada um abre a lista de datas, e
  dá para **desmarcar um dia** em que você vai trabalhar. Cada feriado mostra
  a lei que o cria; os municipais trazem um selo de confiança (lei citada /
  base colaborativa / não confirmado) e um link **"Reportar"** para avisar de
  erro.
- **Meus feriados:** adicione suas próprias folgas (data + nome, se quiser
  repetindo todo ano). Ficam salvas no navegador, podem ser excluídas, entram
  no cálculo e vão junto no link compartilhado.
- Configure o **parcelamento**:
  - **CLT ligada:** dias disponíveis (30 / 20 + abono / outro valor) e
    "Dividir em" (1–3) → todas as divisões válidas pela lei (um bloco ≥14,
    os outros ≥5) aparecem em abas, ordenadas pelo maior descanso.
  - **CLT desligada (livre):** você monta os blocos — quantidade, tamanho de
    cada um, total ao vivo e o botão "Equilibrar".
  - **Banco de horas:** folgas extras (só dias úteis contam). "Junto às
    férias" (padrão) cola os dias antes ou depois de um período de férias (se
    não couber, viram uma folga à parte); "Separado" mantém à parte. "Quando
    pode usar": qualquer data ou um mês específico (ex.: mês do aniversário)
    — aí "Ativar no período" escolhe o período (1–3).
- **Resultado em abas por período:** cada período mostra a **melhor janela de
  cada mês** (agrupadas por ano); escolhendo uma, aparece o **calendário
  colorido** (Férias / Fim de semana / feriado / banco de horas) com Início ·
  Retorno · Extras · Total, e o destaque **"+N dias de folga de graça"**.
- **Compartilhe** o estudo por link (guarda tudo, inclusive o mês escolhido em
  cada período), **exporte** para o Google Calendar ou `.ics`, e reabra os
  **estudos recentes** (salvos no navegador, com "Cidade/UF").
- Segue o **art. 134 da CLT** (Lei 13.467/2017): até 3 períodos, um ≥14 e os
  outros ≥5, sem começar nos 2 dias antes de feriado ou folga. Mapeamento em
  [`docs/COMPLIANCE.md`](docs/COMPLIANCE.md).