import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404: rota inexistente acessada:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="text-center max-w-md">
        <p className="text-sm font-medium uppercase tracking-widest text-primary mb-3">
          Erro 404
        </p>
        <h1 className="text-5xl font-display font-semibold mb-4 tracking-tight">
          Página não encontrada
        </h1>
        <p className="text-muted-foreground mb-8">
          O endereço que você tentou acessar não existe ou foi movido.
        </p>
        <Button asChild>
          <Link to="/">
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar para o início
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
