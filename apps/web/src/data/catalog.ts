export type Category = {
  id: string;
  name: string;
  shortName: string;
  kind: string;
  description: string;
  image: string;
};

export type Product = {
  id: string;
  title: string;
  categoryId: string;
  categoryLabel: string;
  type: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  badge?: string;
  badgeTone?: "orange" | "dark" | "blue" | "green";
  image: string;
  seller: string;
  delivery: string;
  description: string;
  includes: string[];
};

export const categories: Category[] = [
  {
    id: "cursos",
    name: "Cursos & formação",
    shortName: "Cursos",
    kind: "Aprender",
    description: "Cursos online, workshops e masterclasses.",
    image: "/images/cat-cursos.jpg",
  },
  {
    id: "ebooks",
    name: "E-books & publicações",
    shortName: "E-books",
    kind: "Ler",
    description: "E-books, guias, revistas e audiolivros.",
    image: "/images/cat-ebooks.jpg",
  },
  {
    id: "livros",
    name: "Livros físicos",
    shortName: "Livros",
    kind: "Publicações",
    description: "Livros impressos, manuais e revistas.",
    image: "/images/cat-livros.jpg",
  },
  {
    id: "eventos",
    name: "Eventos & bilhetes",
    shortName: "Eventos",
    kind: "Participar",
    description: "Conferências, festivais, webinars e workshops.",
    image: "/images/cat-eventos.jpg",
  },
  {
    id: "templates",
    name: "Downloads & templates",
    shortName: "Templates",
    kind: "Criar",
    description: "Templates, documentos e recursos digitais.",
    image: "/images/cat-templates.jpg",
  },
  {
    id: "software",
    name: "Software & licenças",
    shortName: "Software",
    kind: "Descobrir",
    description: "Aplicações, plugins e ferramentas digitais.",
    image: "/images/cat-software.jpg",
  },
  {
    id: "musica",
    name: "Música & media",
    shortName: "Música",
    kind: "Ouvir & ver",
    description: "Música, áudio, vídeo e recursos multimédia.",
    image: "/images/cat-musica.jpg",
  },
  {
    id: "mentoria",
    name: "Mentoria & serviços",
    shortName: "Mentoria",
    kind: "Colaborar",
    description: "Consultoria, coaching e serviços profissionais.",
    image: "/images/cat-mentoria.jpg",
  },
  {
    id: "comunidades",
    name: "Comunidades & memberships",
    shortName: "Comunidades",
    kind: "Pertencer",
    description: "Comunidades e conteúdos premium.",
    image: "/images/cat-comunidade.jpg",
  },
  {
    id: "vouchers",
    name: "Vouchers & experiências",
    shortName: "Vouchers",
    kind: "Oferecer",
    description: "Vales digitais, cartões-presente e experiências.",
    image: "/images/cat-vouchers.jpg",
  },
];

export const products: Product[] = [
  {
    id: "marketing-digital",
    title: "Marketing Digital para Negócios",
    categoryId: "cursos",
    categoryLabel: "Cursos & formação",
    type: "Curso online",
    price: 18500,
    oldPrice: 25000,
    rating: 4.9,
    reviews: 128,
    badge: "-26%",
    badgeTone: "orange",
    image: "/images/prod-marketing.jpg",
    seller: "Academia NGuvulo",
    delivery: "Acesso imediato",
    description:
      "Aprende a atrair clientes, criar campanhas e vender todos os dias nas redes sociais.",
    includes: [
      "32 aulas em vídeo",
      "Modelos de campanha prontos",
      "Certificado de conclusão",
    ],
  },
  {
    id: "financas-pessoais",
    title: "Finanças Pessoais em Angola",
    categoryId: "ebooks",
    categoryLabel: "E-books & publicações",
    type: "E-book · 96 páginas",
    price: 4900,
    rating: 4.8,
    reviews: 86,
    badge: "Novo",
    badgeTone: "green",
    image: "/images/prod-financas.jpg",
    seller: "Editora NGuvulo",
    delivery: "Download imediato",
    description:
      "Um guia prático para organizar o orçamento, poupar e investir com confiança.",
    includes: ["PDF + EPUB", "Planeador mensal", "Atualizações gratuitas"],
  },
  {
    id: "guia-empreendedor",
    title: "Guia do Empreendedor em Angola",
    categoryId: "ebooks",
    categoryLabel: "E-books & publicações",
    type: "E-book · 72 páginas",
    price: 5900,
    oldPrice: 7900,
    rating: 4.8,
    reviews: 58,
    badge: "-25%",
    badgeTone: "orange",
    image: "/images/cat-ebooks.jpg",
    seller: "Editora NGuvulo",
    delivery: "Download imediato",
    description:
      "Do primeiro cliente à primeira equipa: um roteiro prático para tirar a tua ideia do papel.",
    includes: [
      "Guia passo a passo",
      "Checklist de arranque",
      "Modelos de documentos",
    ],
  },
  {
    id: "luanda-creative-summit",
    title: "Luanda Creative Summit",
    categoryId: "eventos",
    categoryLabel: "Eventos & bilhetes",
    type: "Evento presencial",
    price: 12000,
    rating: 4.9,
    reviews: 64,
    badge: "Poucos lugares",
    badgeTone: "blue",
    image: "/images/prod-summit.jpg",
    seller: "Luanda Creative Hub",
    delivery: "Bilhete digital",
    description:
      "Um dia de conversas, networking e workshops com quem está a construir a economia criativa angolana.",
    includes: [
      "Acesso a todas as sessões",
      "Kit de participante",
      "Sessão de networking",
    ],
  },
  {
    id: "templates-gestao",
    title: "Pack 50 Templates de Gestão",
    categoryId: "templates",
    categoryLabel: "Downloads & templates",
    type: "Templates editáveis",
    price: 7500,
    oldPrice: 10000,
    rating: 4.7,
    reviews: 52,
    badge: "-25%",
    badgeTone: "orange",
    image: "/images/prod-templates.jpg",
    seller: "Studio Muxima",
    delivery: "Download imediato",
    description:
      "Planeamento, propostas e relatórios prontos a personalizar no Canva e no Notion.",
    includes: [
      "50 modelos editáveis",
      "Guia de utilização",
      "Licença comercial",
    ],
  },
  {
    id: "design-grafico",
    title: "Formação Completa em Design Gráfico",
    categoryId: "cursos",
    categoryLabel: "Cursos & formação",
    type: "Curso online",
    price: 24900,
    oldPrice: 41500,
    rating: 4.9,
    reviews: 214,
    badge: "-40%",
    badgeTone: "orange",
    image: "/images/prod-design.jpg",
    seller: "Academia NGuvulo",
    delivery: "Acesso imediato",
    description:
      "Domina identidade visual, redes sociais e apresentações com projectos reais e feedback directo.",
    includes: [
      "48 aulas práticas",
      "Projectos guiados passo a passo",
      "Certificado de conclusão",
    ],
  },
  {
    id: "livro-historias",
    title: "Luanda em Histórias",
    categoryId: "livros",
    categoryLabel: "Livros físicos",
    type: "Livro impresso",
    price: 9500,
    rating: 4.8,
    reviews: 47,
    badge: "Entrega local",
    badgeTone: "green",
    image: "/images/cat-livros.jpg",
    seller: "Edições Kilamba",
    delivery: "Entrega em Luanda",
    description:
      "Uma coleção de crónicas sobre a cidade, as suas pessoas e os lugares que contam a sua história.",
    includes: ["Capa mole · 184 páginas", "Entrega em Luanda", "Marcador NGuvulo"],
  },
  {
    id: "licenca-store-pro",
    title: "NGuvulo Store Pro · Licença anual",
    categoryId: "software",
    categoryLabel: "Software & licenças",
    type: "Licença anual",
    price: 19900,
    rating: 4.9,
    reviews: 39,
    badge: "Para criadores",
    badgeTone: "dark",
    image: "/images/prod-software.jpg",
    seller: "NGuvulo Labs",
    delivery: "Ativação imediata",
    description:
      "Tudo o que precisas para montar a tua loja de produtos digitais e começar a vender online.",
    includes: ["Loja personalizada", "Pagamentos e relatórios", "Suporte prioritário"],
  },
  {
    id: "beatpack-kuduro",
    title: "Beat Pack: Kuduro & Afro House",
    categoryId: "musica",
    categoryLabel: "Música & media",
    type: "Pack de áudio",
    price: 8900,
    rating: 4.8,
    reviews: 41,
    badge: "Novo",
    badgeTone: "green",
    image: "/images/prod-musica.jpg",
    seller: "Estúdio Kilamba",
    delivery: "Download imediato",
    description:
      "Loops, baterias e samples originais prontos para as tuas produções.",
    includes: ["120 loops originais", "Licença para streaming", "Ficheiros WAV"],
  },
  {
    id: "mentoria-carreira",
    title: "Mentoria de Carreira em Tecnologia",
    categoryId: "mentoria",
    categoryLabel: "Mentoria & serviços",
    type: "Sessão 1:1 · 60 min",
    price: 15000,
    rating: 4.9,
    reviews: 37,
    badge: "Agenda aberta",
    badgeTone: "blue",
    image: "/images/prod-mentoria.jpg",
    seller: "NGuvulo Pro",
    delivery: "Agendamento online",
    description:
      "Uma conversa directa sobre carreira, portfólio e próximos passos na área tecnológica.",
    includes: [
      "Sessão individual de 60 min",
      "Plano de acção personalizado",
      "Follow-up por mensagem",
    ],
  },
  {
    id: "comunidade-criadores",
    title: "Comunidade de Criadores NGuvulo",
    categoryId: "comunidades",
    categoryLabel: "Comunidades & memberships",
    type: "Membership · mensal",
    price: 3500,
    rating: 4.8,
    reviews: 73,
    badge: "Mais procurado",
    badgeTone: "dark",
    image: "/images/prod-comunidade.jpg",
    seller: "NGuvulo Community",
    delivery: "Acesso imediato",
    description:
      "Um espaço para tirar dúvidas, partilhar projectos e criar parcerias.",
    includes: [
      "Conversas por área",
      "Sessões ao vivo mensais",
      "Biblioteca de recursos",
    ],
  },
  {
    id: "voucher-jantar",
    title: "Voucher Jantar para Dois",
    categoryId: "vouchers",
    categoryLabel: "Vouchers & experiências",
    type: "Voucher digital",
    price: 20000,
    rating: 4.9,
    reviews: 29,
    badge: "Para oferecer",
    badgeTone: "orange",
    image: "/images/cat-vouchers.jpg",
    seller: "Sabores de Luanda",
    delivery: "Envio por email",
    description:
      "Um presente especial para partilhar uma experiência gastronómica memorável em Luanda.",
    includes: ["Jantar para 2 pessoas", "Válido durante 6 meses", "Cartão digital personalizado"],
  },
];

export const spotlightProduct =
  products.find((product) => product.id === "design-grafico") ?? products[0];

export function formatKz(value: number) {
  return `Kz ${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}
