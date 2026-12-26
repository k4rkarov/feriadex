/**
 * pt-BR legal pages (privacy policy, terms of use). Long-form copy kept out
 * of the flat message catalog; same i18n layer, one file per locale.
 * `{repo}` / `{issues}` placeholders are filled by the page.
 */
export interface LegalSection {
  title: string;
  /** Paragraphs; a line starting with "• " renders as a list item. */
  body: string[];
}

export interface LegalDoc {
  title: string;
  updated: string;
  sections: LegalSection[];
}

const UPDATED = "Última atualização: 26/12/2026";

export const privacyPtBR: LegalDoc = {
  title: "Política de Privacidade",
  updated: UPDATED,
  sections: [
    {
      title: "Resumo",
      body: [
        "O Feriadex não tem servidor nem contas de usuário. Todo o cálculo roda no seu navegador, e nenhum dado das suas férias é enviado para nós.",
      ],
    },
    {
      title: "Quem somos",
      body: [
        "O Feriadex (feriadex.com) é um planejador de férias gratuito, com código-fonte público em {repo}. Dúvidas sobre privacidade podem ser enviadas abrindo uma issue em {issues}.",
      ],
    },
    {
      title: "Dados guardados no seu navegador",
      body: [
        "Algumas informações ficam salvas apenas no seu aparelho (armazenamento local do navegador), para o site lembrar de você:",
        "• Estudos recentes: até 8 simulações salvas quando você copia o link.",
        "• Meus feriados: as folgas que você cadastrou.",
        "• Tema claro ou escuro.",
        "• Suas escolhas de privacidade, quando o site pedir consentimento.",
        "Nada disso sai do seu aparelho. Para apagar, exclua os estudos e feriados no próprio site ou limpe os dados do site nas configurações do navegador.",
      ],
    },
    {
      title: "Link compartilhado",
      body: [
        "Ao compartilhar um estudo, as escolhas vão no próprio endereço (URL): estado, cidade, datas, regime, divisão e os nomes de \"Meus feriados\". Qualquer pessoa com o link vê esses dados. Não coloque informações pessoais nos nomes dos seus feriados.",
      ],
    },
    {
      title: "Serviços de terceiros",
      body: [
        "• Hospedagem: o site é servido pelo GitHub Pages. O GitHub pode registrar dados técnicos de acesso, como endereço IP, para segurança e operação, conforme a Declaração de Privacidade do GitHub.",
        "• Google Agenda: ao exportar, o Google abre com os dados do evento já preenchidos; o que acontece depois segue a política do Google. O arquivo .ics é gerado no seu aparelho.",
        "• Reportar um feriado: abre uma issue pública no GitHub, com a sua conta de lá.",
        "As fontes e os dados de feriados são servidos pelo próprio site.",
      ],
    },
    {
      title: "Doações por Pix",
      body: [
        "A doação é opcional e feita no aplicativo do seu banco; o site só mostra a chave Pix e o QR code, sem coletar nada. Como em qualquer Pix, quem recebe vê o nome de quem pagou, a instituição e parte do CPF, além da mensagem, se você escrever uma. Esses dados são usados apenas para identificar a doação e não são compartilhados.",
      ],
    },
    {
      title: "Cookies, estatísticas e anúncios",
      body: [
        "Hoje o Feriadex não usa cookies, ferramentas de estatística nem anúncios. Se passar a usar, vai pedir o seu consentimento antes de carregar qualquer uma delas (LGPD, arts. 7º e 8º), e você poderá mudar a escolha quando quiser em \"Preferências de privacidade\", no rodapé.",
      ],
    },
    {
      title: "Seus direitos",
      body: [
        "A LGPD (Lei nº 13.709/2018, art. 18) garante, entre outros, acesso, correção e eliminação dos seus dados. Como o Feriadex não guarda dados pessoais em servidores, essas informações ficam sob o seu controle no navegador. Para qualquer pedido ou dúvida, use o contato acima.",
      ],
    },
    {
      title: "Alterações",
      body: [
        "Esta política pode mudar, por exemplo, se o site passar a ter estatísticas ou anúncios. A data da última atualização fica no topo desta página.",
      ],
    },
  ],
};

export const termsPtBR: LegalDoc = {
  title: "Termos de Uso",
  updated: UPDATED,
  sections: [
    {
      title: "O que é o Feriadex",
      body: [
        "Uma ferramenta gratuita e informativa para planejar férias, cruzando feriados e fins de semana com as regras do seu regime de trabalho.",
      ],
    },
    {
      title: "Não é orientação jurídica",
      body: [
        "As regras da CLT, dos estatutos de servidores e dos demais regimes aparecem de forma simplificada. Confirme as datas com o RH, a chefia ou o seu órgão: férias dependem de aprovação, e acordos coletivos, estatutos estaduais e municipais podem ter regras próprias.",
      ],
    },
    {
      title: "Dados de feriados",
      body: [
        "Os feriados vêm de leis, fontes públicas e de uma base colaborativa. Podem conter erros ou estar desatualizados, principalmente os municipais. Confira na sua cidade e desmarque o que não valer; se achar um erro, use \"Reportar\".",
      ],
    },
    {
      title: "Sem garantias",
      body: [
        "O site é oferecido como está, sem garantia de exatidão ou disponibilidade. As decisões tomadas a partir dos resultados são de responsabilidade de quem usa.",
      ],
    },
    {
      title: "Uso",
      body: [
        "Use o site de boa-fé. Não tente sobrecarregá-lo, nem copiar a marca Feriadex para se passar por ele. O código-fonte está publicado em {repo}.",
      ],
    },
    {
      title: "Doações",
      body: [
        "Doações por Pix são voluntárias, não dão acesso a recursos extras nem a suporte prioritário e não criam vínculo. O Feriadex continua gratuito para todos. Se enviou por engano, abra uma issue em {issues} (sem dados pessoais) e a devolução é feita pela função de devolução do próprio Pix.",
      ],
    },
    {
      title: "Privacidade",
      body: ["O tratamento de dados está descrito na Política de Privacidade."],
    },
    {
      title: "Alterações e lei aplicável",
      body: [
        "Estes termos podem mudar; a data da última atualização fica no topo. Aplica-se a lei brasileira. Contato: {issues}.",
      ],
    },
  ],
};
