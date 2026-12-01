import Constants from 'expo-constants';

type Extra = { shopDomain?: string; storefrontApiVersion?: string; storefrontToken?: string };
const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

export const SHOP_DOMAIN = extra.shopDomain || 'www.bullringfabrics.co.uk';
export const API_VERSION = extra.storefrontApiVersion || '2025-07';
// Optional. Without a token the app uses Shopify's tokenless Storefront API access,
// which covers products, collections, search and cart. Add a public Storefront
// token (Headless channel) in app.json → extra.storefrontToken for higher limits.
export const STOREFRONT_TOKEN = extra.storefrontToken || '';
export const STORE_URL = `https://${SHOP_DOMAIN}`;
