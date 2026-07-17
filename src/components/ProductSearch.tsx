import React, { useState, useEffect } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Product } from '@/types/poster';
import { Input } from '@/components/ui/input';
import { toast } from "sonner";
import { searchProducts } from '@/services/productService';

interface ProductSearchProps {
  onSelect: (product: Product) => void;
  onProductSelect?: (product: Product) => void;
  selectedProductCode?: string;
}

const ProductSearch: React.FC<ProductSearchProps> = ({ onSelect, onProductSelect, selectedProductCode }) => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (selectedProductCode && allProducts.length > 0) {
      const product = allProducts.find(p => p.PRODUTO_ID.toString() === selectedProductCode);
      if (product) {
        setValue(product.PRODUTO_ID.toString());
        setSearchTerm(product.DESCRICAO_COMPLETA);
      }
    }
  }, [selectedProductCode, allProducts]);

  const handleSearch = async (term: string) => {
    setSearchTerm(term);
    
    if (term.length < 3) {
      setProducts([]);
      return;
    }

    setLoading(true);
    try {
      const results = await searchProducts(term);
      setAllProducts(results);
      setProducts(results);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      toast.error('Erro ao buscar produtos');
    } finally {
      setLoading(false);
    }
  };

  const selectedProduct = products.find((product) => product.PRODUTO_ID.toString() === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full md:w-[700px] justify-between"
        >
          {selectedProduct ? (
            <span className="truncate">{selectedProduct.DESCRICAO_COMPLETA}</span>
          ) : (
            "Selecione um produto..."
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[92vw] md:w-[700px] p-0" align="start">
        <div className="p-2">
          <Input
            placeholder="Buscar produtos..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="mb-2"
          />
          
          {loading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : products.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              {searchTerm.length > 3 ? "Nenhum produto encontrado." : "Digite pelo menos 3 caracteres para buscar."}
            </div>
          ) : (
            <div className="max-h-[50vh] overflow-y-auto">
              {products.map((product) => (
                <div
                  key={product.PRODUTO_ID}
                  className={cn(
                    "flex items-center gap-2 p-2 cursor-pointer hover:bg-accent rounded-md",
                    value === product.PRODUTO_ID.toString() && "bg-accent"
                  )}
                  onClick={() => {
                    setValue(product.PRODUTO_ID.toString());
                    setSearchTerm(product.DESCRICAO_COMPLETA);
                    setOpen(false);
                    onSelect(product);
                    if (onProductSelect) {
                      onProductSelect(product);
                    }
                  }}
                >
                  <Check
                    className={cn(
                      "h-4 w-4 shrink-0",
                      value === product.PRODUTO_ID.toString() ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="font-medium truncate">{product.DESCRICAO_COMPLETA}</span>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      {product.CATEGORIA && (
                        <span className="text-primary">{product.CATEGORIA}</span>
                      )}
                      <span>Cód. {product.PRODUTO_ID}</span>
                      <span>EAN {product.EAN}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    {product.PRECO_PROMOCAO > 0 ? (
                      <>
                        <span className="block text-xs text-muted-foreground line-through">
                          R$ {product.PRECO_VENDA.toFixed(2).replace('.', ',')}
                        </span>
                        <span className="block font-semibold text-destructive">
                          R$ {product.PRECO_PROMOCAO.toFixed(2).replace('.', ',')}
                        </span>
                      </>
                    ) : (
                      <span className="block font-semibold">
                        R$ {product.PRECO_VENDA.toFixed(2).replace('.', ',')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default ProductSearch;
