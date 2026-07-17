import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save } from 'lucide-react';
import NavBar from '@/components/NavBar';
import PosterCanvas, { PosterCanvasRef } from '@/components/PosterCanvas';
import { getPosterById, savePoster, updatePoster } from '@/services/posterService';
import { toast } from "sonner";
import { fabric } from 'fabric';
import EditorSidebar from '@/components/EditorSidebar';

declare global {
  interface Window {
    fabricCanvas: fabric.Canvas;
  }
}

const Editor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('Novo Cartaz');
  const [posterData, setPosterData] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(id ? true : false);
  const posterCanvasRef = useRef<PosterCanvasRef>(null);
  
  useEffect(() => {
    if (id) {
      const loadPoster = async () => {
        const poster = await getPosterById(id);
        if (poster) {
          setTitle(poster.title);
          setPosterData(poster.data);
        } else {
          toast.error('Cartaz não encontrado');
          navigate('/');
        }
        setLoading(false);
      };
      loadPoster();
    }
  }, [id, navigate]);
  
  const handleSave = async () => {
    if (!posterCanvasRef.current) {
      toast.error('Canvas não encontrado');
      return;
    }

    console.log('[handleSave] Iniciando salvamento do cartaz');
    console.log('[handleSave] ID do cartaz:', id);

    const canvasData = posterCanvasRef.current.getCanvasData();
    if (!canvasData) {
      console.error('[handleSave] Erro: Não foi possível obter os dados do canvas');
      toast.error('Não foi possível obter os dados do cartaz');
      return;
    }

    try {
      if (!canvasData.json.objects || canvasData.json.objects.length === 0) {
        console.error('[handleSave] Erro: Canvas está vazio');
        toast.error('O cartaz está vazio');
        return;
      }

      const jsonString = JSON.stringify(canvasData.json);
      const posterData = {
        title,
        data: jsonString,
        thumbnail: canvasData.thumbnail,
        updatedAt: Date.now()
      };

      console.log('[handleSave] Dados do cartaz preparados:', {
        title,
        dataLength: jsonString.length,
        thumbnail: canvasData.thumbnail,
        updatedAt: new Date(posterData.updatedAt).toISOString()
      });

      if (id) {
        console.log('[handleSave] Atualizando cartaz existente');
        const updatedPoster = await updatePoster(id, posterData);
        if (updatedPoster) {
          console.log('[handleSave] Cartaz atualizado com sucesso:', updatedPoster);
          toast.success('Cartaz atualizado com sucesso!');
          navigate('/');
        } else {
          console.error('[handleSave] Erro: Falha ao atualizar cartaz');
          toast.error('Erro ao atualizar o cartaz');
        }
      } else {
        console.log('[handleSave] Criando novo cartaz');
        const newPoster = await savePoster(posterData);
        if (newPoster) {
          console.log('[handleSave] Novo cartaz criado com sucesso:', newPoster);
          toast.success('Cartaz salvo com sucesso!');
          navigate('/');
        } else {
          console.error('[handleSave] Erro: Falha ao criar cartaz');
          toast.error('Erro ao salvar o cartaz');
        }
      }
    } catch (error) {
      console.error('[handleSave] Erro ao salvar cartaz:', error);
      console.error('[handleSave] Stack trace:', error.stack);
      toast.error('Ocorreu um erro ao salvar o cartaz');
    }
  };

  const handleAddImage = (imageUrl: string) => {
    if (posterCanvasRef.current) {
      posterCanvasRef.current.addImage(imageUrl);
    }
  };

  const handleAddProductField = (field: string) => {
    if (posterCanvasRef.current) {
      posterCanvasRef.current.addProductField(field);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <NavBar />
        <div className="flex-1 flex items-center justify-center">
          <p>Carregando cartaz...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      
      <div className="flex-1 bg-muted/30">
        <div className="container py-6">
          {/* Cabeçalho */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
                <ArrowLeft size={20} />
              </Button>
              <h1 className="text-2xl font-bold font-display">
                {id ? 'Editar Cartaz' : 'Novo Cartaz'}
              </h1>
            </div>
            <Button onClick={handleSave} className="gap-2">
              <Save size={20} />
              {id ? 'Atualizar' : 'Salvar'}
            </Button>
          </div>
          
          {/* Área de Edição */}
          <div className="flex gap-6">
            {/* Sidebar */}
            <div className="w-80">
              <EditorSidebar
                title={title}
                onTitleChange={setTitle}
                onAddImage={handleAddImage}
                onAddProductField={handleAddProductField}
              />
            </div>

            {/* Canvas */}
            <div className="flex-1">
              <PosterCanvas 
                ref={posterCanvasRef}
                initialData={posterData}
                readOnly={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editor;
