export interface Product {
  PRODUTO_ID: number;
  DESCRICAO_COMPLETA: string;
  EAN: string;
  PRECO_VENDA: number;
  DATA_INICIO_PROM: string;
  DATA_FIM_PROM: string;
  PRECO_PROMOCAO: number;
  CATEGORIA?: string;
}

export interface Poster {
  id: string;
  title: string;
  thumbnail?: string;
  data: string;
  createdAt: number;
  updatedAt: number;
  selectedProductId?: string; // Reference to the product that should be used for printing
}
