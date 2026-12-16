import { products as staticProducts } from "@/data/catalog";
import type { CatalogProduct } from "./commerce-api";

export type ResolvedCartProduct = {
  slug: string;
  title: string;
  image: string;
  seller: string;
  typeLabel: string;
  delivery: string;
  priceMinor: number;
  physical: boolean;
};

const STATIC_BY_ID = new Map(staticProducts.map((product) => [product.id, product]));

/**
 * Resolve um item do carrinho pelo slug. Os produtos da API têm prioridade
 * (incluem o preço final com comissão e produtos criados por vendedores);
 * os produtos estáticos do catálogo servem de fallback.
 */
export function resolveCartProduct(
  slug: string,
  apiProducts: CatalogProduct[],
): ResolvedCartProduct | null {
  const apiProduct = apiProducts.find((product) => product.slug === slug);
  if (apiProduct) {
    return {
      slug: apiProduct.slug,
      title: apiProduct.title,
      image: apiProduct.image || "/images/prod-design.jpg",
      seller: apiProduct.seller || "NGuvulo",
      typeLabel: apiProduct.typeLabel || apiProduct.type || "Produto",
      delivery: apiProduct.delivery || "Entrega digital",
      priceMinor: apiProduct.priceMinor,
      physical: apiProduct.type === "PHYSICAL_BOOK",
    };
  }

  const staticProduct = STATIC_BY_ID.get(slug);
  if (staticProduct) {
    return {
      slug: staticProduct.id,
      title: staticProduct.title,
      image: staticProduct.image,
      seller: staticProduct.seller,
      typeLabel: staticProduct.type,
      delivery: staticProduct.delivery,
      priceMinor: Math.round(staticProduct.price * 100),
      physical:
        staticProduct.type === "Livro físico" ||
        staticProduct.type === "Livro impresso" ||
        staticProduct.categoryId === "livros",
    };
  }

  return null;
}
