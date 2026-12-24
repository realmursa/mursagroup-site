/* ==========================================================================
   MURSA GROUP — CONTEÚDO E LINKS (edite aqui; o site se monta sozinho)
   --------------------------------------------------------------------------
   Produtos: todos no mesmo domínio, só o final da URL muda.
   Ex.: slug "salario-blindado" → https://mursagroup.com/salario-blindado
   Para adicionar um ebook: coloque a capa (1120×1680 ou maior, proporção 2:3) em assets/img/capas/
   e copie um bloco da lista abaixo.
   ========================================================================== */

window.MURSA_BASE_URL = "https://mursagroup.com/";

/* Ebooks — "chips" vêm das próprias capas. "colors" = a identidade visual de cada capa
   (fundo, fundo 2, destaque e cor do texto) usada no mundo de cada ebook. */
window.MURSA_EBOOKS = [
  { slug: "salario-blindado", para: "Pra quem ganha pouco e quer ver o dinheiro sobrar.", url: "https://www.mursagroup.com/ebook/01.html", aff: "https://dashboard.kiwify.com/join/affiliate/2Vs6Lcyy", colors: { bg: "#0c1a31", bg2: "#22395c", acc: "#e9c46a", ink: "#f4f1ea" }, cover: "assets/img/capas/salario-blindado.jpg", tag: "Finanças",
    title: "Operação Salário Blindado", sub: "Como fazer seu dinheiro sobrar todo mês, mesmo ganhando pouco.",
    chips: ["8 missões", "+5 bônus"] },
  { slug: "lucrando-com-ia", para: "Pra quem quer renda extra na internet, sem aparecer.", url: "https://www.mursagroup.com/ebook/08.html", aff: "https://dashboard.kiwify.com/join/affiliate/Tw9SslHu", colors: { bg: "#3b3fd8", bg2: "#129ed8", acc: "#ffd23f", ink: "#ffffff" }, cover: "assets/img/capas/lucrando-com-ia.jpg", tag: "Renda extra",
    title: "Lucrando com IA", sub: "50 formas de usar o ChatGPT para ganhar dinheiro na internet. Sem aparecer e sem experiência.",
    chips: ["Edição completa", "50 formas", "+5 bônus"] },
  { slug: "habitos-inquebraveis", para: "Pra quem começa e desiste: acordar cedo, estudar, treinar.", url: "https://www.mursagroup.com/ebook/02.html", aff: "https://dashboard.kiwify.com/join/affiliate/km9Ed3ij", colors: { bg: "#200f25", bg2: "#6b3446", acc: "#f59c6a", ink: "#fbeee6" }, cover: "assets/img/capas/habitos-inquebraveis.jpg", tag: "Desenvolvimento",
    title: "Hábitos Inquebráveis", sub: "Método Ritmo: acordar cedo, estudar e treinar.",
    chips: ["Método Ritmo", "+5 bônus"] },
  { slug: "cliente-fiel", para: "Pra quem atende clientes e quer a agenda cheia todo mês.", url: "https://www.mursagroup.com/ebook/09.html", aff: "https://dashboard.kiwify.com/join/affiliate/NYMrc5yj", colors: { bg: "#2e1812", bg2: "#764a3c", acc: "#e9b49c", ink: "#fbf1ec" }, cover: "assets/img/capas/cliente-fiel.jpg", tag: "Negócios",
    title: "Cliente Fiel, Agenda Cheia", sub: "As estratégias que fazem suas clientes voltarem todo mês e ainda indicarem você para as amigas.",
    chips: ["Método VOLTA", "+5 bônus"] },
  { slug: "voz-de-impacto", para: "Pra quem trava em reuniões, entrevistas e apresentações.", url: "https://www.mursagroup.com/ebook/03.html", aff: "https://dashboard.kiwify.com/join/affiliate/iYV4hwOO", colors: { bg: "#120e0b", bg2: "#473729", acc: "#f2c59c", ink: "#f7efe6" }, cover: "assets/img/capas/voz-de-impacto.jpg", tag: "Comunicação",
    title: "Voz de Impacto", sub: "O guia completo para falar bem em reuniões, entrevistas e apresentações.",
    chips: ["Método F.A.L.A.", "+5 bônus"] },
  { slug: "cao-obediente", para: "Pra quem tem cachorro e cansou de latido, xixi fora do lugar e puxão.", url: "https://www.mursagroup.com/ebook/10.html", aff: "https://dashboard.kiwify.com/join/affiliate/ekJnX5Dh", colors: { bg: "#9f4a20", bg2: "#e58244", acc: "#fff1e2", ink: "#fff7ef" }, cover: "assets/img/capas/cao-obediente.jpg", tag: "Pets",
    title: "Cão Obediente em 15 Minutos Por Dia", sub: "O guia de adestramento em casa para acabar com latidos, xixi no lugar errado e puxões na coleira.",
    chips: ["Método 3x5", "+5 bônus"] },
  { slug: "projeto-nova-versao", para: "Pra quem quer mudar a rotina e o corpo em 30 dias.", url: "https://www.mursagroup.com/ebook/04.html", aff: "https://dashboard.kiwify.com/join/affiliate/Nk4cf2Vu", colors: { bg: "#0c0807", bg2: "#572918", acc: "#ff6a2b", ink: "#fbf1ea" }, cover: "assets/img/capas/projeto-nova-versao.jpg", tag: "Rotina e corpo",
    title: "Projeto Nova Versão", sub: "30 dias para mudar sua rotina e transformar seu corpo.",
    chips: ["Ebook + desafio", "30 dias", "+5 bônus"] },
  { slug: "300-mensagens-prontas", para: "Pra quem vende pelo WhatsApp e não sabe o que responder.", url: "https://www.mursagroup.com/ebook/05.html", aff: "https://dashboard.kiwify.com/join/affiliate/fZOyHmrr", colors: { bg: "#06231d", bg2: "#0a5e46", acc: "#7cdf9c", ink: "#f2eee4" }, cover: "assets/img/capas/300-mensagens-prontas.jpg", tag: "Vendas",
    title: "300 Mensagens Prontas", sub: "Para atrair clientes, recuperar vendas e transformar conversas em pedidos.",
    chips: ["300 mensagens", "+5 bônus"] },
  { slug: "credito-aprovado", para: "Pra quem tem dívidas e quer limpar o nome.", url: "https://www.mursagroup.com/ebook/06.html", aff: "https://dashboard.kiwify.com/join/affiliate/TNFQTw1y", colors: { bg: "#0d2429", bg2: "#1f3e44", acc: "#d9b44a", ink: "#f2f6f3" }, cover: "assets/img/capas/credito-aprovado.jpg", tag: "Finanças",
    title: "Código do Crédito Aprovado", sub: "Como quitar dívidas por centavos e destravar seu CPF.",
    chips: ["Dívidas", "CPF"] },
  { slug: "pare-de-pagar-para-trabalhar", para: "Pra quem vende e não sabe se está tendo lucro.", url: "https://www.mursagroup.com/ebook/07.html", aff: "https://dashboard.kiwify.com/join/affiliate/Mht11xj7", colors: { bg: "#051121", bg2: "#162d4c", acc: "#e0c480", ink: "#f4f1ea" }, cover: "assets/img/capas/pare-de-pagar-para-trabalhar.jpg", tag: "Negócios",
    title: "Pare de Pagar Para Trabalhar", sub: "A fórmula de 3 minutos para precificar seus produtos com lucro máximo.",
    chips: ["31 páginas", "5 bônus"] }
];

/* Programa de afiliados: comissão de cada ebook vendido pelo link de afiliado.
   Os links ficam no campo "aff" de cada ebook acima. */
window.MURSA_AFILIADOS = { comissao: 50 };

/* Frentes de atuação. "link" leva para a seção ligada a cada frente. */
window.MURSA_AREAS = [
  { key: "tecnologia", title: "Tecnologia", text: "Softwares, sistemas, sites e ferramentas digitais. Casa da Veltrix Software e da Nexora Web Studio.", link: "#veltrix", linkText: "Conhecer a Veltrix" },
  { key: "educacao", title: "Educação", text: "Cursos, livros e ebooks que tornam o conhecimento acessível e aplicável.", link: "#biblioteca", linkText: "Ver a biblioteca" },
  { key: "design", title: "Design", text: "Identidade visual, branding e criação que dão personalidade às marcas. Casa da Lasta Design.", link: "#lasta", linkText: "Conhecer a Lasta" },
  { key: "esports", title: "Esports", text: "Competitividade, habilidade e evolução. Casa da SKL Team.", link: "https://www.mursagroup.com/sklteam.html", linkText: "Conhecer a SKL" },
  { key: "marketing", title: "Marketing", text: "Estratégia, gestão comercial e crescimento para negócios digitais. Casa da Elevats.", link: "https://www.mursagroup.com/elevats.html", linkText: "Conhecer a Elevats", isNew: true },
  { key: "servicos", title: "Serviços", text: "Soluções para pessoas, profissionais e empresas, cada uma com proposta própria." },
  { key: "novos", title: "Novos segmentos", text: "Novos nichos e mercados. A diversificação está no DNA do grupo." }
];

/* SKL Team */
window.MURSA_SKL = {
  slug: "skl",
  url: "https://www.mursagroup.com/sklteam.html",
  instagram: "https://www.instagram.com/sklteamgg/",
  fronts: [
    { title: "Pro Players", text: "Jogam os campeonatos pela SKL." },
    { title: "Influencers", text: "Criam conteúdo e levam a SKL pras redes." },
    { title: "Designers", text: "Fazem as artes e o visual do time." },
    { title: "Administrators", text: "Organizam e cuidam do time por dentro." }
  ]
};

/* Elevats — textos fiéis ao contexto oficial (sem números, clientes ou promessas). */
window.MURSA_ELEVATS = {
  url: "https://www.mursagroup.com/elevats.html",
  discord: "https://discord.com/users/1581136382871601352",
  tagline: "A gente transforma comunidade em negócio.",
  about: "Marketing e vendas pra pequenos negócios no Discord. A gente acha onde a venda trava, monta o plano, executa e acompanha.",
  goals: [
    { title: "Aquisição", text: "Trazer gente que pode virar cliente. Não é só encher o servidor." },
    { title: "Conversão", text: "Fazer essa galera comprar: servidor organizado, texto que vende e compra fácil." }
  ],
  services: [
    { title: "Arrumar o servidor", text: "Canais, regras, loja e caminho de compra." },
    { title: "Plano de marketing", text: "Calendário, campanhas e lançamentos." },
    { title: "Design que vende", text: "Banners, flyers e artes de produto." },
    { title: "Texto que converte", text: "Lançamentos, promoções e anúncios." },
    { title: "Trazer clientes", text: "Parcerias, indicação e tráfego quando fizer sentido." },
    { title: "Sites e landing pages", text: "Páginas pra vender fora do Discord." },
    { title: "Olhar os números", text: "Resultados, melhores horários e relatórios simples." },
    { title: "Resgatar vendas", text: "Diagnóstico e plano quando a venda cai." }
  ],
  formats: ["Serviço avulso", "Projeto pontual", "Gestão mensal"],
  method: ["Diagnosticar", "Planejar", "Implementar", "Medir", "Otimizar"],
  niches: ["Games e RP", "Criadores", "Educação e cursos", "Criativos", "Tech", "Lojas", "Comunidades e serviços"],
  stance: "Milagre não existe. A Elevats não garante faturamento: faz diagnóstico, plano e ajusta com base nos dados.",
  rules: ["Sem spam", "Sem membros falsos", "Sem compra ou venda de servidores", "Dentro das regras do Discord e da LGPD"]
};

/* História */
window.MURSA_HISTORY = [
  { tag: "A origem", title: "Design e Segurança Digital", text: "Os primeiros projetos nasceram nessas duas áreas." },
  { tag: "A necessidade", title: "Uma identidade em comum", text: "As iniciativas pediam princípios compartilhados e um padrão de qualidade." },
  { tag: "11.04.2023", title: "Nasce a Mursa Group", text: "Giovanni Mursa funda o grupo para elevar cada marca à excelência." },
  { tag: "Hoje", title: "Multissetorial", text: "Tecnologia, Educação, Design, Esports, Marketing e serviços. Um único padrão." },
  { tag: "O futuro", title: "Expansão e legado", text: "Novas marcas, novos mercados, um legado duradouro." }
];

/* Valores */
window.MURSA_VALUES = [
  { title: "Qualidade", text: "Excelência em cada detalhe." },
  { title: "Inovação", text: "Novas ideias, sempre." },
  { title: "Dedicação", text: "Compromisso com cada iniciativa." },
  { title: "Evolução", text: "Melhorar, continuamente." },
  { title: "Identidade", text: "Cada marca, uma personalidade." },
  { title: "Experiência", text: "Momentos que fazem diferença." },
  { title: "Ambição", text: "Novos mercados, novos horizontes." },
  { title: "Legado", text: "Honrar a origem. Construir o futuro." }
];

/* Números reais, calculados a partir deste arquivo */
window.MURSA_STATS = function () {
  const ebooks = window.MURSA_EBOOKS || [];
  const bonus = ebooks.reduce((t, b) => t + (/5 bônus/i.test((b.chips || []).join(" ")) ? 5 : 0), 0);
  return [
    { n: 2023, label: "Ano de fundação" },
    { n: (window.MURSA_AREAS || []).length, label: "Frentes de atuação" },
    { n: ebooks.length, label: "Ebooks na biblioteca" },
    { n: bonus, label: "Bônus nos ebooks" },
    { n: (window.MURSA_VALUES || []).length, label: "Valores" }
  ];
};

/* Caminho real de cada capa: usa a <img data-cover> do HTML (o Bootstrap Studio pode
   mudar a pasta das imagens ao exportar). Sem a lista no HTML, vale o caminho acima. */
(function () {
  var list = document.querySelectorAll("#mgCovers img[data-cover]");
  if (!list.length) return;
  var map = {};
  for (var i = 0; i < list.length; i++) map[list[i].getAttribute("data-cover")] = list[i].getAttribute("src");
  (window.MURSA_EBOOKS || []).forEach(function (b) { if (map[b.cover]) b.coverSrc = map[b.cover]; });
})();
