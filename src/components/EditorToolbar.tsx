import React from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Image as ImageIcon, Type, Square, Circle, Minus, Plus, 
  Download, Undo, Redo, Trash2, XCircle, 
  Palette, ArrowUp, ArrowDown, Grid, Ruler, Triangle
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';

interface EditorToolbarProps {
  onExport: () => void;
  onAddText: () => void;
  onAddImage: (imageUrl: string) => void;
  onAddShape: (shape: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onDeleteSelected: () => void;
  onFontChange: (font: string) => void;
  onAddProductField: (field: string) => void;
  onColorChange: (color: string) => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onToggleGrid: () => void;
  onGridSizeChange: (size: number) => void;
  showGrid: boolean;
  gridSize: number;
  canUndo: boolean;
  canRedo: boolean;
  selectedFont: string;
  selectedColor: string;
  selectedFontSize: number;
  onFontSizeChange: (size: number) => void;
}

const EditorToolbar: React.FC<EditorToolbarProps> = ({
  onExport,
  onAddText,
  onAddImage,
  onAddShape,
  onUndo,
  onRedo,
  onClear,
  onDeleteSelected,
  onFontChange,
  onAddProductField,
  onColorChange,
  onBringForward,
  onSendBackward,
  onToggleGrid,
  onGridSizeChange,
  showGrid,
  gridSize,
  canUndo,
  canRedo,
  selectedFont,
  selectedColor,
  selectedFontSize,
  onFontSizeChange
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        onAddImage(imageUrl);
      };
      reader.readAsDataURL(file);
    }
    // Reset input para permitir selecionar o mesmo arquivo novamente
    event.target.value = '';
  };

  return (
    <div className="w-full bg-card border rounded-lg shadow-sm p-2 flex flex-wrap items-center gap-2 print-hidden">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={onExport}>
              <Download size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Exportar como imagem</TooltipContent>
        </Tooltip>
      </div>

      <Separator orientation="vertical" className="h-8" />

      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onUndo}
              disabled={!canUndo}
            >
              <Undo size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Desfazer</TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onRedo}
              disabled={!canRedo}
            >
              <Redo size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Refazer</TooltipContent>
        </Tooltip>
      </div>

      <Separator orientation="vertical" className="h-8" />

      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={onAddText}>
              <Type size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Adicionar texto</TooltipContent>
        </Tooltip>

        <Select value={selectedFont} onValueChange={onFontChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Selecionar fonte" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Poppins" style={{ fontFamily: 'Poppins, sans-serif' }}>Poppins</SelectItem>
            <SelectItem value="Roboto" style={{ fontFamily: 'Roboto, sans-serif' }}>Roboto</SelectItem>
            <SelectItem value="Montserrat" style={{ fontFamily: 'Montserrat, sans-serif' }}>Montserrat</SelectItem>
            <SelectItem value="Pacifico" style={{ fontFamily: 'Pacifico, cursive' }}>Pacifico</SelectItem>
            <SelectItem value="Acme" style={{ fontFamily: 'Acme, sans-serif' }}>Acme</SelectItem>
            <SelectItem value="Great Vibes" style={{ fontFamily: 'Great Vibes, cursive' }}>Great Vibes</SelectItem>
            <SelectItem value="Titan One" style={{ fontFamily: 'Titan One, sans-serif' }}>Titan One</SelectItem>
            <SelectItem value="Indie Flower" style={{ fontFamily: 'Indie Flower, cursive' }}>Indie Flower</SelectItem>
            <SelectItem value="Permanent Marker" style={{ fontFamily: 'Permanent Marker, cursive' }}>Permanent Marker</SelectItem>
            <SelectItem value="Kaushan Script" style={{ fontFamily: 'Kaushan Script, cursive' }}>Kaushan Script</SelectItem>
            <SelectItem value="Arial" style={{ fontFamily: 'Arial, sans-serif' }}>Arial</SelectItem>
            <SelectItem value="Times New Roman" style={{ fontFamily: 'Times New Roman, serif' }}>Times New Roman</SelectItem>
            <SelectItem value="Helvetica" style={{ fontFamily: 'Helvetica, sans-serif' }}>Helvetica</SelectItem>
            <SelectItem value="Georgia" style={{ fontFamily: 'Georgia, serif' }}>Georgia</SelectItem>
            <SelectItem value="Verdana" style={{ fontFamily: 'Verdana, sans-serif' }}>Verdana</SelectItem>
            <SelectItem value="Tahoma" style={{ fontFamily: 'Tahoma, sans-serif' }}>Tahoma</SelectItem>
            <SelectItem value="Trebuchet MS" style={{ fontFamily: 'Trebuchet MS, sans-serif' }}>Trebuchet MS</SelectItem>
            <SelectItem value="Courier New" style={{ fontFamily: 'Courier New, monospace' }}>Courier New</SelectItem>
            <SelectItem value="Impact" style={{ fontFamily: 'Impact, sans-serif' }}>Impact</SelectItem>
          </SelectContent>
        </Select>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={handleImageClick}>
              <ImageIcon size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Adicionar imagem do computador</TooltipContent>
        </Tooltip>
      </div>

      <Separator orientation="vertical" className="h-8" />

      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={() => onAddShape('rect')}>
              <Square size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Adicionar retângulo</TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={() => onAddShape('circle')}>
              <Circle size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Adicionar círculo</TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={() => onAddShape('triangle')}>
              <Triangle size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Adicionar triângulo</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={() => onAddShape('line')}>
              <Minus size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Adicionar linha</TooltipContent>
        </Tooltip>
      </div>

      <Separator orientation="vertical" className="h-8" />

      <div className="flex items-center gap-1">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon">
              <Palette size={18} />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="grid grid-cols-7 gap-2">
              {['#000000', '#FFFFFF', '#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899'].map((color) => (
                <button
                  key={color}
                  className={`w-8 h-8 rounded-full border-2 ${selectedColor === color ? 'border-black' : 'border-transparent'}`}
                  style={{ backgroundColor: color }}
                  onClick={() => onColorChange(color)}
                />
              ))}
            </div>
            <div className="mt-4">
              <Input
                type="color"
                value={selectedColor}
                onChange={(e) => onColorChange(e.target.value)}
                className="w-full"
              />
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <Separator orientation="vertical" className="h-8" />

      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={onBringForward}>
              <ArrowUp size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Trazer para frente</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={onSendBackward}>
              <ArrowDown size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Enviar para trás</TooltipContent>
        </Tooltip>
      </div>

      <Separator orientation="vertical" className="h-8" />

      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onToggleGrid}
              className={showGrid ? 'bg-accent' : ''}
            >
              <Grid size={18} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Mostrar/Ocultar Grid</TooltipContent>
        </Tooltip>

        {showGrid && (
          <div className="flex items-center gap-2">
            <Ruler size={18} className="text-muted-foreground" />
            <Input
              type="number"
              min="0.1"
              step="0.1"
              value={gridSize}
              onChange={(e) => onGridSizeChange(parseFloat(e.target.value))}
              className="w-20"
            />
            <span className="text-sm text-muted-foreground">cm</span>
          </div>
        )}
      </div>

      <Separator orientation="vertical" className="h-8" />

      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={onClear}>
              <Trash2 size={18} className="text-destructive" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Limpar todo o cartaz</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={onDeleteSelected}>
              <XCircle size={18} className="text-destructive" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Excluir elemento selecionado</TooltipContent>
        </Tooltip>
      </div>

      <Separator orientation="vertical" className="h-8" />

      <div className="flex items-center gap-2 border-l pl-2">
        <span className="text-sm text-muted-foreground">Tamanho:</span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onFontSizeChange(Math.max(8, selectedFontSize - 2))}
            className="h-8 w-8"
          >
            <Minus size={16} />
          </Button>
          <span className="text-sm w-8 text-center">{selectedFontSize}</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onFontSizeChange(Math.min(72, selectedFontSize + 2))}
            className="h-8 w-8"
          >
            <Plus size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EditorToolbar;
