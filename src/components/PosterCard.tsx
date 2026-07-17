import React, { useState } from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Printer, Copy, ImageIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Poster } from '@/types/poster';
import { duplicatePoster } from '@/services/posterService';
import { toast } from 'sonner';

interface PosterCardProps {
  poster: Poster;
  onDelete: (id: string) => void;
}

const PosterCard: React.FC<PosterCardProps> = ({ poster, onDelete }) => {
  const navigate = useNavigate();
  const [dupLoading, setDupLoading] = useState(false);

  const handleDuplicate = async () => {
    if (dupLoading) return;
    setDupLoading(true);
    try {
      const newPoster = await duplicatePoster(poster.id);
      if (!newPoster) {
        toast.error('Não foi possível duplicar o cartaz.');
        return;
      }
      toast.success('Cartaz duplicado com sucesso!');
      navigate(`/editor/${newPoster.id}`);
    } catch {
      toast.error('Erro ao duplicar o cartaz.');
    } finally {
      setDupLoading(false);
    }
  };

  return (
    <Card className="overflow-hidden animate-fade-in transition-shadow hover:shadow-md">
      <div className="aspect-[3/4] overflow-hidden bg-muted relative group">
        {poster.thumbnail ? (
          <img
            src={poster.thumbnail}
            alt={poster.title}
            className="w-full h-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <ImageIcon className="h-10 w-10 opacity-40" />
          </div>
        )}
        <div className="absolute inset-0 bg-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <Button size="sm" variant="secondary" asChild>
            <Link to={`/editor/${poster.id}`}>
              <Edit size={16} className="mr-1" /> Editar
            </Link>
          </Button>
          <Button size="sm" variant="secondary" asChild>
            <Link to={`/print/${poster.id}`}>
              <Printer size={16} className="mr-1" /> Imprimir
            </Link>
          </Button>
        </div>
      </div>
      <CardContent className="pt-4">
        <h3 className="font-display font-medium text-lg truncate">{poster.title}</h3>
        <p className="text-sm text-muted-foreground">
          Criado em {new Date(poster.createdAt).toLocaleDateString('pt-BR')}
        </p>
      </CardContent>
      <CardFooter className="flex justify-between border-t pt-4">
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(poster.id)}
        >
          <Trash2 size={16} className="mr-1" /> Excluir
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={handleDuplicate}
          disabled={dupLoading}
        >
          <Copy size={16} className="mr-1" />
          {dupLoading ? 'Duplicando...' : 'Duplicar'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PosterCard;
