import { API_VERSION, SHOP_DOMAIN, STOREFRONT_TOKEN } from './config';

export type Money = { amount: string; currencyCode: string };
export type Image = { url: string; altText?: string | null; width?: number; height?: number };

export type ProductCard = {
  id: string;
  handle: string;
  title: string;
  availableForSale: boolean;
  featuredImage: Image | null;
  priceRange: { minVariantPrice: Money };
  compareAtPriceRange: { minVariantPrice: Money };
};

export type Variant = {
  id: string;
  title: string;
  availableForSale: boolean;
  quantityAvailable?: number | null;
  price: Money;
  compareAtPrice: Money | null;
  image: Image | null;
  selectedOptions: { name: string; value: string }[];
};

export type Product = ProductCard & {
  description: string;
  descriptionHtml: string;
  images: { nodes: Image[] };
  options: { name: string; optionValues: { name: string }[] }[];
  variants: { nodes: Variant[] };
};

export type Collection = {
  id: string;
  handle: string;
  title: string;
  description?: string;
  image: Image | null;
};

export type CartLine = {
  id: string;
  quantity: number;
  cost: { totalAmount: Money };
  merchandise: {
    id: string;
    title: string;
    price: Money;
    image: Image | null;
    product: { handle: string; title: string };
  };
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money; totalAmount: Money };
  lines: { nodes: CartLine[] };
};

type PageInfo = { hasNextPage: boolean; endCursor: string | null };

const ENDPOINT = `https://${SHOP_DOMAIN}/api/${API_VERSION}/graphql.json`;

export class ShopifyError extends Error {}

export async function storefront<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (STOREFRONT_TOKEN) headers['X-Shopify-Storefront-Access-Token'] = STOREFRONT_TOKEN;
  const res = await fetch(ENDPOINT, { method: 'POST', headers, body: JSON.stringify({ query, variables }) });
  if (!res.ok) throw new ShopifyError(`Shop is unavailable right now (${res.status}).`);
  const json = await res.json();
  if (json.errors?.length) throw new ShopifyError(json.errors[0].message);
  return json.data as T;
}

const CARD = `
  fragment Card on Product {
    id handle title availableForSale
    featuredImage { url altText width height }
    priceRange { minVariantPrice { amount currencyCode } }
    compareAtPriceRange { minVariantPrice { amount currencyCode } }
  }`;

const CART = `
  fragment CartFields on Cart {
    id checkoutUrl totalQuantity
    cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } }
    lines(first: 100) {
      nodes {
        id quantity
        cost { totalAmount { amount currencyCode } }
        merchandise {
          ... on ProductVariant {
            id title
            price { amount currencyCode }
            image { url altText }
            product { handle title }
          }
        }
      }
    }
  }`;

export type ProductSort = 'BEST_SELLING' | 'CREATED' | 'PRICE_ASC' | 'PRICE_DESC' | 'TITLE';

function sortArgs(sort: ProductSort) {
  if (sort === 'PRICE_ASC') return { sortKey: 'PRICE', reverse: false };
  if (sort === 'PRICE_DESC') return { sortKey: 'PRICE', reverse: true };
  if (sort === 'CREATED') return { sortKey: 'CREATED', reverse: true };
  return { sortKey: sort, reverse: false };
}

export async function getCollections(first = 50): Promise<Collection[]> {
  const d = await storefront<{ collections: { nodes: Collection[] } }>(
    `query($first:Int!){ collections(first:$first, sortKey: TITLE){ nodes { id handle title image { url altText width height } } } }`,
    { first },
  );
  return d.collections.nodes;
}

export async function getCollectionProducts(handle: string, sort: ProductSort = 'BEST_SELLING', after?: string | null, first = 24) {
  const { sortKey, reverse } = sortArgs(sort);
  const d = await storefront<{
    collection: (Collection & { products: { nodes: ProductCard[]; pageInfo: PageInfo } }) | null;
  }>(
    `${CARD}
    query($handle:String!, $first:Int!, $after:String, $sortKey: ProductCollectionSortKeys, $reverse:Boolean){
      collection(handle:$handle){
        id handle title description image { url altText width height }
        products(first:$first, after:$after, sortKey:$sortKey, reverse:$reverse){
          nodes { ...Card } pageInfo { hasNextPage endCursor }
        }
      }
    }`,
    { handle, first, after: after ?? null, sortKey, reverse },
  );
  return d.collection;
}

export async function getProducts(sort: ProductSort = 'BEST_SELLING', first = 12) {
  const { sortKey, reverse } = sortArgs(sort);
  const key = sortKey === 'CREATED' ? 'CREATED_AT' : sortKey;
  const d = await storefront<{ products: { nodes: ProductCard[] } }>(
    `${CARD} query($first:Int!, $sortKey: ProductSortKeys, $reverse:Boolean){ products(first:$first, sortKey:$sortKey, reverse:$reverse){ nodes { ...Card } } }`,
    { first, sortKey: key, reverse },
  );
  return d.products.nodes;
}

export async function getProduct(handle: string): Promise<Product | null> {
  const d = await storefront<{ product: Product | null }>(
    `${CARD}
    query($handle:String!){
      product(handle:$handle){
        ...Card description descriptionHtml
        images(first: 20){ nodes { url altText width height } }
        options { name optionValues { name } }
        variants(first: 100){
          nodes {
            id title availableForSale
            price { amount currencyCode } compareAtPrice { amount currencyCode }
            image { url altText width height }
            selectedOptions { name value }
          }
        }
      }
    }`,
    { handle },
  );
  return d.product;
}

export async function searchProducts(term: string, after?: string | null, first = 24) {
  const d = await storefront<{ search: { totalCount: number; nodes: ProductCard[]; pageInfo: PageInfo } }>(
    `${CARD}
    query($q:String!, $first:Int!, $after:String){
      search(query:$q, first:$first, after:$after, types:[PRODUCT], unavailableProducts: LAST){
        totalCount nodes { ... on Product { ...Card } } pageInfo { hasNextPage endCursor }
      }
    }`,
    { q: term, first, after: after ?? null },
  );
  return d.search;
}

type UserError = { message: string };
function check(errors: UserError[] | undefined) {
  if (errors?.length) throw new ShopifyError(errors[0].message);
}

export async function cartCreate(lines: { merchandiseId: string; quantity: number }[]): Promise<Cart> {
  const d = await storefront<{ cartCreate: { cart: Cart; userErrors: UserError[] } }>(
    `${CART} mutation($lines:[CartLineInput!]){ cartCreate(input:{ lines:$lines }){ cart { ...CartFields } userErrors { message } } }`,
    { lines },
  );
  check(d.cartCreate.userErrors);
  return d.cartCreate.cart;
}

export async function cartGet(id: string): Promise<Cart | null> {
  const d = await storefront<{ cart: Cart | null }>(`${CART} query($id:ID!){ cart(id:$id){ ...CartFields } }`, { id });
  return d.cart;
}

export async function cartLinesAdd(cartId: string, lines: { merchandiseId: string; quantity: number }[]): Promise<Cart> {
  const d = await storefront<{ cartLinesAdd: { cart: Cart; userErrors: UserError[] } }>(
    `${CART} mutation($cartId:ID!, $lines:[CartLineInput!]!){ cartLinesAdd(cartId:$cartId, lines:$lines){ cart { ...CartFields } userErrors { message } } }`,
    { cartId, lines },
  );
  check(d.cartLinesAdd.userErrors);
  return d.cartLinesAdd.cart;
}

export async function cartLinesUpdate(cartId: string, lines: { id: string; quantity: number }[]): Promise<Cart> {
  const d = await storefront<{ cartLinesUpdate: { cart: Cart; userErrors: UserError[] } }>(
    `${CART} mutation($cartId:ID!, $lines:[CartLineUpdateInput!]!){ cartLinesUpdate(cartId:$cartId, lines:$lines){ cart { ...CartFields } userErrors { message } } }`,
    { cartId, lines },
  );
  check(d.cartLinesUpdate.userErrors);
  return d.cartLinesUpdate.cart;
}

export async function cartLinesRemove(cartId: string, lineIds: string[]): Promise<Cart> {
  const d = await storefront<{ cartLinesRemove: { cart: Cart; userErrors: UserError[] } }>(
    `${CART} mutation($cartId:ID!, $lineIds:[ID!]!){ cartLinesRemove(cartId:$cartId, lineIds:$lineIds){ cart { ...CartFields } userErrors { message } } }`,
    { cartId, lineIds },
  );
  check(d.cartLinesRemove.userErrors);
  return d.cartLinesRemove.cart;
}
