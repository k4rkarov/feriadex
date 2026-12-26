
<h1 align=center><img src="apps/web/public/images/logo.png" width="50%"></h1>

O Feriadex encontra os **melhores dias para tirar férias**: emenda feriados e
fins de semana para você descansar o máximo de dias seguidos gastando o mínimo
de dias de trabalho. O nome junta *feriado* e *index*.

Feito primeiro para o Brasil (pt-BR) e pensado para crescer para outros
países. **Só front-end:** um site estático, sem servidor — os feriados são
calculados ou vêm embutidos no site, e todo o cálculo roda no navegador.

## O que ele faz

- Escolha o **regime** (PJ, CLT ou Servidor), o **estado** e a **cidade** (com busca,
  sem diferenciar acentos), sua **semana de trabalho** e o **período de busca**
  (datas sempre em `DD/MM/AAAA`, digitadas ou pelo calendário; até 2 anos).
- Veja o **contador de feriados** ao vivo — Nacionais · Estaduais ·
  Municipais · Facultativos · Meus feriados. Cada um abre a lista de datas, e
  dá para **desmarcar um dia** em que você vai trabalhar. Cada feriado mostra
  a lei que o cria; os municipais trazem um selo de confiança (lei citada /
  base colaborativa / não confirmado) e um link **"Reportar"** para avisar de
  erro. Datas móveis (Carnaval, Sexta-feira Santa, Corpus Christi) e datas
  por regra (ex.: "2ª segunda-feira de janeiro", "última sexta de
  setembro", "segunda após o 3º domingo de novembro") são calculadas para
  cada ano.
- **Meus feriados:** adicione suas próprias folgas (data + nome, se quiser
  repetindo todo ano). Ficam salvas no navegador, podem ser excluídas, entram
  no cálculo e vão junto no link compartilhado.
- Configure o **parcelamento**:
  - **CLT** (e servidor celetista): dias disponíveis (30 / 20 + abono / outro valor) e
    "Dividir em" (1–3) → todas as divisões válidas pela lei (um bloco ≥14,
    os outros ≥5) aparecem em abas, ordenadas pelo maior descanso.
  - **Servidor estatutário:** abas com as melhores divisões para a categoria
    escolhida, ou **Sugestões | Montar o meu** para montar os blocos à mão
    (até 3). Raios X tem os 2 blocos fixos de 20 (um por semestre) e MG
    conta em dias úteis.
  - **PJ (livre):** você monta os blocos — quantidade, tamanho de cada um,
    total ao vivo e o botão "Equilibrar".
  - **Banco de horas:** folgas extras (só dias úteis contam). "Junto às
    férias" (padrão) cola os dias antes ou depois de um período de férias (se
    não couber, viram uma folga à parte); "Separado" mantém à parte. "Quando
    pode usar": qualquer data ou um mês específico (ex.: mês do aniversário)
    — aí "Ativar no período" escolhe o período (1–3).
- **Resultado em abas por período:** cada período mostra a **melhor janela de
  cada mês** (agrupadas por ano); escolhendo uma, aparece o **calendário
  colorido** (Férias / Fim de semana / feriado / banco de horas) com Início ·
  Retorno · Extras · Total, e o destaque **"+N dias de folga de graça"**.
- **Privacidade:** tudo roda no navegador, sem conta nem servidor. Páginas
  de [política de privacidade](https://feriadex.com/politica-privacidade) e
  [termos de uso](https://feriadex.com/termos). Se um dia houver estatísticas
  ou anúncios, eles só carregam depois do consentimento (LGPD), com
  "Preferências de privacidade" no rodapé.
- **Apoie com Pix:** "☕ Apoie o Feriadex" no rodapé (e "Curtiu? Me paga um
  café" no resultado) abre o QR code e copia a chave. Veja
  [Apoie o projeto](#apoie-o-projeto).
- **Compartilhe** o estudo por link (guarda tudo, inclusive o mês escolhido em
  cada período), **exporte** para o Google Calendar ou `.ics`, e reabra os
  **estudos recentes** (salvos no navegador, com "Cidade/UF").
- Segue as regras de cada **regime**, e o cabeçalho mostra a lei do regime
  escolhido:
  - **PJ:** livre — quantos períodos quiser, de qualquer tamanho.
  - **CLT** (art. 134, Lei 13.467/2017): até 3 períodos, um ≥14 e os outros
    ≥5, sem começar nos 2 dias antes de feriado ou folga; pode vender até 10
    dias (abono).
  - **Servidor público**, com o **vínculo**:
    - **Estatutário:** "Dias disponíveis" por categoria, cada uma com sua
      regra — 30 dias (regra geral, Lei 8.112/1990, art. 77: até 3 períodos,
      sem mínimo, sem venda), 45 (docentes federais, Lei 12.772/2012, art.
      36), 60 (magistratura e MP: inteiros ou 30 + 30), 20 + 20 (raios X, um
      bloco por semestre, art. 79), 25 dias úteis (servidor estadual de MG,
      Lei 869/1952: até 2 períodos de 10+) ou outro valor. As melhores
      divisões aparecem em abas (sugestões com blocos de 5+ dias) e "Montar o
      meu" monta qualquer divisão legal.
    - **Celetista** (empregado público): férias pela CLT.

    Mostra também as folgas **só de servidor** (ex.: Dia do Servidor, 28/10;
    dias previstos em lei estadual em GO, SE, RO, DF e PR), que nos outros
    regimes ficam ocultas e, para o celetista, aparecem desmarcadas. Estados
    e municípios podem ter regras próprias (confira o estatuto do seu órgão),
    e as datas dependem de aprovação da chefia.

  Mapeamento em [`docs/COMPLIANCE.md`](docs/COMPLIANCE.md).
## Apoie o projeto

O Feriadex é gratuito e sem cadastro. Se ele te ajudou a ganhar uns dias de
folga, um Pix de qualquer valor ajuda a manter o projeto no ar ☕

**Chave Pix (aleatória):** `9336bbbd-87ab-4cee-b479-bb6713cc7906`

No site, o botão "☕ Apoie o Feriadex" (rodapé) mostra o QR code.
