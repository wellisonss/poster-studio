import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Printer, FileDown } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import ProductSearch from "@/components/ProductSearch";
import { Product } from "@/types/poster";

interface PrintPreviewProps {
  posterData: string;
  onExport: () => void;
  onProductSelect?: (product: Product) => void;
  selectedProductCode?: string;
}

const PrintPreview: React.FC<PrintPreviewProps> = ({
  posterData,
  onExport,
  onProductSelect,
  selectedProductCode,
}) => {
  const handlePrint = () => window.print();

  return (
    <div className="print-hidden">
      <Card>
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold mb-4">Configurações de Impressão</h2>

          {onProductSelect && (
            <div className="mb-6">
              <h3 className="text-lg font-medium mb-3">Selecionar Produto para Impressão</h3>
              <ProductSearch onSelect={onProductSelect} selectedProductCode={selectedProductCode} />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-medium mb-3">Tamanho do Papel</h3>
              <RadioGroup defaultValue="a4" className="space-y-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="a4" id="a4" />
                  <Label htmlFor="a4">A4 (210 × 297mm)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="a3" id="a3" />
                  <Label htmlFor="a3">A3 (297 × 420mm)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="letter" id="letter" />
                  <Label htmlFor="letter">Carta (216 × 279mm)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="custom" id="custom" />
                  <Label htmlFor="custom">Personalizado</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">Orientação</h3>
              <RadioGroup defaultValue="portrait" className="space-y-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="portrait" id="portrait" />
                  <Label htmlFor="portrait">Retrato</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="landscape" id="landscape" />
                  <Label htmlFor="landscape">Paisagem</Label>
                </div>
              </RadioGroup>

              <h3 className="text-lg font-medium mb-3 mt-6">Qualidade</h3>
              <Select defaultValue="high">
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione a qualidade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Rascunho</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-4">
            <Button onClick={handlePrint} className="flex-1">
              <Printer className="mr-2 h-4 w-4" />
              Imprimir cartaz
            </Button>
            <Button variant="outline" onClick={onExport} className="flex-1">
              <FileDown className="mr-2 h-4 w-4" />
              Exportar como imagem
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PrintPreview;
