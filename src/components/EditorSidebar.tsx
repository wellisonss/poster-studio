import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ImagePlus, Plus } from 'lucide-react';

interface EditorSidebarProps {
  title: string;
  onTitleChange: (title: string) => void;
  onAddImage: (imageUrl: string) => void;
  onAddProductField: (field: string) => void;
}

const predefinedImages = [
  { name: 'Oferta', path: '/selos/oferta.svg' },
  { name: 'Promoção', path: '/selos/promocao.svg' },
  { name: 'Novo', path: '/selos/novo.svg' },
  { name: 'Desconto', path: '/selos/desconto.svg' },
  { name: 'Combo', path: '/selos/combo.svg' },
];

const EditorSidebar: React.FC<EditorSidebarProps> = ({
  title,
  onTitleChange,
  onAddImage,
  onAddProductField,
}) => {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Título */}
          <div>
            <Label htmlFor="title" className="text-sm font-medium mb-2 block">
              Título do Cartaz
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Digite o título do cartaz"
            />
          </div>

            {/* Campos do Produto */}
            <div>
            <h3 className="text-sm font-medium mb-3">Adicionar Informações</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span>Descrição</span>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => onAddProductField('name')}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="price">
                    <AccordionTrigger className="p-0 pr-3 w-full">
                      <span>Preço</span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2 flex flex-col">
                        <Button
                          className='align-start justify-start mt-4'
                          variant="ghost"
                          size="sm"
                          onClick={() => onAddProductField('price_regular')}
                        >
                          Preço Regular
                        </Button>
                        <Button
                          className='align-start justify-start'
                          variant="ghost"
                          size="sm"
                          onClick={() => onAddProductField('price_promo')}
                        >
                          Preço Promocional
                        </Button>
                        
                        <Button
                          className='align-start justify-start'
                          variant="ghost"
                          size="sm"
                          onClick={() => onAddProductField('regular_part')}
                        >
                          Parte Regular
                        </Button>

                        <Button
                          className='align-start justify-start'
                          variant="ghost"
                          size="sm"
                          onClick={() => onAddProductField('decimal_part')}
                        >
                          Parte Decimal
                        </Button>

                        <Button
                          className='align-start justify-start'
                          variant="ghost"
                          size="sm"
                          onClick={() => onAddProductField('regular_promotional_part')}
                        >
                          Parte Regular Promocional
                        </Button>

                        <Button
                          className='align-start justify-start'
                          variant="ghost"
                          size="sm"
                          onClick={() => onAddProductField('decimal_promotional_part')}
                        >
                          Parte Decimal Promocional
                        </Button>
                        
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
              <div className="flex items-center justify-between">
                <span>Código</span>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => onAddProductField('code')}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <span>EAN</span>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => onAddProductField('ean')}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <span>Início Promoção</span>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => onAddProductField('inicio_promo')}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <span>Fim Promoção</span>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => onAddProductField('fim_promo')}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <span>Data de Impressão</span>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => onAddProductField('data_impressao')}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Galeria de Imagens */}
          <div>
            <Label className="text-sm font-medium block mb-2">
              Selos e Adesivos
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {predefinedImages.map((image) => (
                <Button 
                  key={image.path}
                  variant="outline"
                  className="h-24 p-2 relative group"
                  onClick={() => onAddImage(image.path)}
                >
                  <img
                    src={image.path}
                    alt={image.name}
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ImagePlus className="h-6 w-6 text-white" />
                  </div>
                </Button>
              ))}
            </div>
          </div>


        </div>
      </CardContent>
    </Card>
  );
};

export default EditorSidebar; 