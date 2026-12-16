import { PrismaClient } from '@prisma/client';
import { hashSync } from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

// O Prisma CLI não carrega o .env da raiz do monorepo; o seed carrega aqui.
function loadRootEnv() {
  const envPath = new URL('../../../.env', import.meta.url);
  if (!existsSync(envPath)) {
    return;
  }
  for (const rawLine of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }
    const separator = line.indexOf('=');
    if (separator === -1) {
      continue;
    }
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadRootEnv();

const prisma = new PrismaClient();

const categories = [
  {
    slug: 'cursos',
    name: 'Cursos & formação',
  },
  {
    slug: 'ebooks',
    name: 'E-books & publicações',
  },
  {
    slug: 'livros',
    name: 'Livros físicos',
  },
  {
    slug: 'eventos',
    name: 'Eventos & bilhetes',
  },
  {
    slug: 'templates',
    name: 'Downloads & templates',
  },
  {
    slug: 'software',
    name: 'Software & licenças',
  },
  {
    slug: 'musica',
    name: 'Música & media',
  },
  {
    slug: 'mentoria',
    name: 'Mentoria & serviços',
  },
  {
    slug: 'comunidades',
    name: 'Comunidades & memberships',
  },
  {
    slug: 'vouchers',
    name: 'Vouchers & experiências',
  },
];

const productTypeByCategory = {
  cursos: 'COURSE',
  ebooks: 'EBOOK',
  livros: 'PHYSICAL_BOOK',
  eventos: 'EVENT',
  templates: 'DIGITAL_DOWNLOAD',
  software: 'DIGITAL_DOWNLOAD',
  musica: 'DIGITAL_DOWNLOAD',
  mentoria: 'SERVICE',
  comunidades: 'MEMBERSHIP',
  vouchers: 'DIGITAL_DOWNLOAD',
};

const products = [
  {
    slug: 'marketing-digital',
    title: 'Marketing Digital para Negócios',
    category: 'cursos',
    typeLabel: 'Curso online',
    price: 18500,
    oldPrice: 25000,
    badge: '-26%',
    badgeTone: 'orange',
    rating: 4.9,
    reviews: 128,
    image: '/images/prod-marketing.jpg',
    seller: 'Academia NGuvulo',
    delivery: 'Acesso imediato',
    shortDescription:
      'Aprende a atrair clientes, criar campanhas e vender todos os dias nas redes sociais.',
    includes: [
      '32 aulas em vídeo',
      'Modelos de campanha prontos',
      'Certificado de conclusão',
    ],
  },
  {
    slug: 'financas-pessoais',
    title: 'Finanças Pessoais em Angola',
    category: 'ebooks',
    typeLabel: 'E-book · 96 páginas',
    price: 4900,
    badge: 'Novo',
    badgeTone: 'green',
    rating: 4.8,
    reviews: 86,
    image: '/images/prod-financas.jpg',
    seller: 'Editora NGuvulo',
    delivery: 'Download imediato',
    shortDescription:
      'Um guia prático para organizar o orçamento, poupar e investir com confiança.',
    includes: ['PDF + EPUB', 'Planeador mensal', 'Atualizações gratuitas'],
  },
  {
    slug: 'guia-empreendedor',
    title: 'Guia do Empreendedor em Angola',
    category: 'ebooks',
    typeLabel: 'E-book · 72 páginas',
    price: 5900,
    oldPrice: 7900,
    badge: '-25%',
    badgeTone: 'orange',
    rating: 4.8,
    reviews: 58,
    image: '/images/cat-ebooks.jpg',
    seller: 'Editora NGuvulo',
    delivery: 'Download imediato',
    shortDescription:
      'Do primeiro cliente à primeira equipa: um roteiro prático para tirar a tua ideia do papel.',
    includes: [
      'Guia passo a passo',
      'Checklist de arranque',
      'Modelos de documentos',
    ],
  },
  {
    slug: 'luanda-creative-summit',
    title: 'Luanda Creative Summit',
    category: 'eventos',
    typeLabel: 'Evento presencial',
    price: 12000,
    badge: 'Poucos lugares',
    badgeTone: 'blue',
    rating: 4.9,
    reviews: 64,
    image: '/images/prod-summit.jpg',
    seller: 'Luanda Creative Hub',
    delivery: 'Bilhete digital',
    shortDescription:
      'Um dia de conversas, networking e workshops com quem está a construir a economia criativa angolana.',
    includes: [
      'Acesso a todas as sessões',
      'Kit de participante',
      'Sessão de networking',
    ],
  },
  {
    slug: 'templates-gestao',
    title: 'Pack 50 Templates de Gestão',
    category: 'templates',
    typeLabel: 'Templates editáveis',
    price: 7500,
    oldPrice: 10000,
    badge: '-25%',
    badgeTone: 'orange',
    rating: 4.7,
    reviews: 52,
    image: '/images/prod-templates.jpg',
    seller: 'Studio Muxima',
    delivery: 'Download imediato',
    shortDescription:
      'Planeamento, propostas e relatórios prontos a personalizar no Canva e no Notion.',
    includes: [
      '50 modelos editáveis',
      'Guia de utilização',
      'Licença comercial',
    ],
  },
  {
    slug: 'design-grafico',
    title: 'Formação Completa em Design Gráfico',
    category: 'cursos',
    typeLabel: 'Curso online',
    price: 24900,
    oldPrice: 41500,
    badge: '-40%',
    badgeTone: 'orange',
    rating: 4.9,
    reviews: 214,
    image: '/images/prod-design.jpg',
    seller: 'Academia NGuvulo',
    delivery: 'Acesso imediato',
    shortDescription:
      'Domina identidade visual, redes sociais e apresentações com projectos reais e feedback directo.',
    includes: [
      '48 aulas práticas',
      'Projectos guiados passo a passo',
      'Certificado de conclusão',
    ],
  },
  {
    slug: 'livro-historias',
    title: 'Luanda em Histórias',
    category: 'livros',
    typeLabel: 'Livro impresso',
    price: 9500,
    badge: 'Entrega local',
    badgeTone: 'green',
    rating: 4.8,
    reviews: 47,
    image: '/images/cat-livros.jpg',
    seller: 'Edições Kilamba',
    delivery: 'Entrega em Luanda',
    shortDescription:
      'Uma coleção de crónicas sobre a cidade, as suas pessoas e os lugares que contam a sua história.',
    includes: ['Capa mole · 184 páginas', 'Entrega em Luanda', 'Marcador NGuvulo'],
  },
  {
    slug: 'licenca-store-pro',
    title: 'NGuvulo Store Pro · Licença anual',
    category: 'software',
    typeLabel: 'Licença anual',
    price: 19900,
    badge: 'Para criadores',
    badgeTone: 'dark',
    rating: 4.9,
    reviews: 39,
    image: '/images/prod-software.jpg',
    seller: 'NGuvulo Labs',
    delivery: 'Ativação imediata',
    shortDescription:
      'Tudo o que precisas para montar a tua loja de produtos digitais e começar a vender online.',
    includes: ['Loja personalizada', 'Pagamentos e relatórios', 'Suporte prioritário'],
  },
  {
    slug: 'beatpack-kuduro',
    title: 'Beat Pack: Kuduro & Afro House',
    category: 'musica',
    typeLabel: 'Pack de áudio',
    price: 8900,
    badge: 'Novo',
    badgeTone: 'green',
    rating: 4.8,
    reviews: 41,
    image: '/images/prod-musica.jpg',
    seller: 'Estúdio Kilamba',
    delivery: 'Download imediato',
    shortDescription:
      'Loops, baterias e samples originais prontos para as tuas produções.',
    includes: ['120 loops originais', 'Licença para streaming', 'Ficheiros WAV'],
  },
  {
    slug: 'mentoria-carreira',
    title: 'Mentoria de Carreira em Tecnologia',
    category: 'mentoria',
    typeLabel: 'Sessão 1:1 · 60 min',
    price: 15000,
    badge: 'Agenda aberta',
    badgeTone: 'blue',
    rating: 4.9,
    reviews: 37,
    image: '/images/prod-mentoria.jpg',
    seller: 'NGuvulo Pro',
    delivery: 'Agendamento online',
    shortDescription:
      'Uma conversa directa sobre carreira, portfólio e próximos passos na área tecnológica.',
    includes: [
      'Sessão individual de 60 min',
      'Plano de acção personalizado',
      'Follow-up por mensagem',
    ],
  },
  {
    slug: 'comunidade-criadores',
    title: 'Comunidade de Criadores NGuvulo',
    category: 'comunidades',
    typeLabel: 'Membership · mensal',
    price: 3500,
    badge: 'Mais procurado',
    badgeTone: 'dark',
    rating: 4.8,
    reviews: 73,
    image: '/images/prod-comunidade.jpg',
    seller: 'NGuvulo Community',
    delivery: 'Acesso imediato',
    shortDescription:
      'Um espaço para tirar dúvidas, partilhar projectos e criar parcerias.',
    includes: [
      'Conversas por área',
      'Sessões ao vivo mensais',
      'Biblioteca de recursos',
    ],
  },
  {
    slug: 'voucher-jantar',
    title: 'Voucher Jantar para Dois',
    category: 'vouchers',
    typeLabel: 'Voucher digital',
    price: 20000,
    badge: 'Para oferecer',
    badgeTone: 'orange',
    rating: 4.9,
    reviews: 29,
    image: '/images/cat-vouchers.jpg',
    seller: 'Sabores de Luanda',
    delivery: 'Envio por email',
    shortDescription:
      'Um presente especial para partilhar uma experiência gastronómica memorável em Luanda.',
    includes: [
      'Jantar para 2 pessoas',
      'Válido durante 6 meses',
      'Cartão digital personalizado',
    ],
  },
];

async function main() {
  const creatorRole = await prisma.role.upsert({
    where: { name: 'CREATOR' },
    update: {},
    create: { name: 'CREATOR' },
  });

  const creator = await prisma.user.upsert({
    where: { email: 'catalogo@nguvulo.ao' },
    update: { displayName: 'NGuvulo Catálogo', status: 'ACTIVE' },
    create: {
      email: 'catalogo@nguvulo.ao',
      displayName: 'NGuvulo Catálogo',
      passwordHash: hashSync(randomBytes(32).toString('hex'), 12),
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: creator.id, roleId: creatorRole.id } },
    update: {},
    create: { userId: creator.id, roleId: creatorRole.id },
  });

  const categoryIds = new Map();
  for (const category of categories) {
    const row = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: { slug: category.slug, name: category.name },
    });
    categoryIds.set(category.slug, row.id);
  }

  for (const product of products) {
    const categoryId = categoryIds.get(product.category);
    if (!categoryId) {
      throw new Error(`Categoria desconhecida no seed: ${product.category}`);
    }

    const data = {
      creatorId: creator.id,
      categoryId,
      title: product.title,
      shortDescription: product.shortDescription,
      description: product.shortDescription,
      type: productTypeByCategory[product.category],
      status: 'PUBLISHED',
      currency: 'AOA',
      priceMinor: product.price * 100,
      publishedAt: new Date('2026-01-15T09:00:00.000Z'),
      metadata: {
        typeLabel: product.typeLabel,
        image: product.image,
        seller: product.seller,
        delivery: product.delivery,
        includes: product.includes,
        ...(product.oldPrice ? { oldPriceMinor: product.oldPrice * 100 } : {}),
        ...(product.badge ? { badge: product.badge } : {}),
        ...(product.badgeTone ? { badgeTone: product.badgeTone } : {}),
        rating: product.rating,
        reviews: product.reviews,
      },
    };

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: data,
      create: { slug: product.slug, ...data },
    });
  }

  console.log(
    `Catálogo sincronizado: ${categories.length} categorias e ${products.length} produtos.`,
  );
}

main()
  .catch((error) => {
    console.error('Falha ao sincronizar o catálogo:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
