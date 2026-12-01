export interface Retailer {
  name: string;
  searchUrl: (query: string) => string;
}

/** UK retailers chosen for good-quality tins. Search links checked December 2026. */
export const RETAILERS: readonly Retailer[] = [
  { name: 'Amazon', searchUrl: (q) => `https://www.amazon.co.uk/s?k=${encode(q)}` },
  { name: 'John Lewis', searchUrl: (q) => `https://www.johnlewis.com/search?search-term=${encode(q)}` },
  {
    name: 'Robert Dyas',
    searchUrl: (q) => `https://www.robertdyas.co.uk/catalogsearch/result/?q=${encode(q)}`,
  },
  { name: 'Lakeland', searchUrl: (q) => `https://www.lakeland.co.uk/search?q=${encode(q)}` },
  { name: 'ProCook', searchUrl: (q) => `https://www.procook.co.uk/shop/search?q=${encode(q)}` },
];

function encode(query: string): string {
  return encodeURIComponent(query).replace(/%20/g, '+');
}
