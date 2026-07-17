import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Search, Trash2 } from 'lucide-react';
import NavBar from '@/components/NavBar';
import PosterCard from '@/components/PosterCard';
import { Poster } from '@/types/poster';
import { getAllPosters, deletePoster } from '@/services/posterService';
import { toast } from 'sonner';

const Index = () => {
  const [posters, setPosters] = useState<Poster[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [posterToDelete, setPosterToDelete] = useState<string | null>(null);

  useEffect(() => {
    loadPosters();
  }, []);

  const loadPosters = async () => {
    try {
      setPosters(await getAllPosters());
    } catch (error) {
      console.error('Erro ao carregar cartazes:', error);
      toast.error('Erro ao carregar cartazes');
    }
  };

  const confirmDelete = async () => {
    if (!posterToDelete) return;
    try {
      const success = await deletePoster(posterToDelete);
      if (success) {
        setPosters((prev) => prev.filter((p) => p.id !== posterToDelete));
        toast.success('Cartaz excluído com sucesso!');
      } else {
        toast.error('Ocorreu um erro ao excluir o cartaz.');
      }
    } catch (error) {
      console.error('Erro ao excluir cartaz:', error);
      toast.error('Erro ao excluir cartaz');
    } finally {
      setPosterToDelete(null);
    }
  };

  const filteredPosters = posters.filter((poster) =>
    poster.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NavBar />

      <main className="flex-1 container py-10">
        <div className="flex flex-col md:flex-row justify-between md:items-end mb-8 gap-4">
          <div>
            <p className="text-sm font-medium text-primary mb-1">Galeria</p>
            <h1 className="text-3xl md:text-4xl font-display font-semibold tracking-tight">
              Meus Cartazes
            </h1>
            <p className="text-muted-foreground mt-2">
              Crie, edite e imprima cartazes de ofertas dos seus produtos.
            </p>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Buscar cartazes..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Button asChild>
              <Link to="/editor">
                <Plus className="mr-2 h-4 w-4" /> Novo Cartaz
              </Link>
            </Button>
          </div>
        </div>

        {filteredPosters.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPosters.map((poster) => (
              <PosterCard
                key={poster.id}
                poster={poster}
                onDelete={setPosterToDelete}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/40 rounded-xl border border-dashed">
            <h3 className="text-xl font-display font-medium mb-2">
              {searchQuery ? 'Nenhum cartaz encontrado' : 'Você ainda não tem cartazes'}
            </h3>
            <p className="text-muted-foreground mb-6">
              {searchQuery
                ? `Não encontramos cartazes com "${searchQuery}".`
                : 'Crie seu primeiro cartaz para começar!'}
            </p>

            {!searchQuery && (
              <Button asChild>
                <Link to="/editor">
                  <Plus className="mr-2 h-4 w-4" /> Criar Cartaz
                </Link>
              </Button>
            )}
          </div>
        )}
      </main>

      <AlertDialog
        open={!!posterToDelete}
        onOpenChange={() => setPosterToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Cartaz</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este cartaz? Esta ação não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Index;
