import { Product } from '@/types/poster';
import { mockProducts } from '@/data/mockProducts';

/**
 * Busca de produtos 100% offline, sobre o catálogo mockado em memória.
 * Um pequeno atraso simula a latência de rede para deixar os estados de
 * carregamento visíveis na demonstração.
 */
const NETWORK_DELAY_MS = 220;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const searchProducts = async (term: string): Promise<Product[]> => {
  const query = term.trim().toLowerCase();
  if (query.length < 3) return [];

  await delay(NETWORK_DELAY_MS);

  const isNumeric = /^\d+$/.test(query);

  const results = mockProducts.filter((product) => {
    if (isNumeric) {
      return (
        product.PRODUTO_ID.toString().includes(query) ||
        product.EAN.includes(query)
      );
    }
    return (
      product.DESCRICAO_COMPLETA.toLowerCase().includes(query) ||
      (product.CATEGORIA?.toLowerCase().includes(query) ?? false)
    );
  });

  return results.slice(0, 25);
};

/** Retorna o catálogo completo (usado para pré-visualização e seleção inicial). */
export const getAllProducts = async (): Promise<Product[]> => {
  await delay(NETWORK_DELAY_MS);
  return mockProducts;
};

export const getProductById = (id: string): Product | undefined =>
  mockProducts.find((product) => product.PRODUTO_ID.toString() === id);
