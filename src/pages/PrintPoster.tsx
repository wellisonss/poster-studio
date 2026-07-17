import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import type { fabric } from "fabric";

import { Button } from "@/components/ui/button";
import NavBar from "@/components/NavBar";
import PosterCanvas, { PosterCanvasRef } from "@/components/PosterCanvas";
import ProductSearch from "@/components/ProductSearch";

import { getPosterById } from "@/services/posterService";
import { Product } from "@/types/poster";

type DataField =
  | "name"
  | "code"
  | "ean"
  | "price_regular"
  | "price_promo"
  | "regular_part"
  | "decimal_part"
  | "regular_promotional_part"
  | "decimal_promotional_part"
  | "inicio_promo"
  | "fim_promo"
  | "data_impressao";

type FabricTextboxWithField = fabric.Textbox & { dataField?: DataField };

type PosterEntity = {
  id: string;
  data: string;
  selectedProductId?: string;
};

const PrintPoster: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [poster, setPoster] = useState<PosterEntity | null>(null);
  const [loading, setLoading] = useState(true);

  const posterCanvasRef = useRef<PosterCanvasRef | null>(null);

  useEffect(() => {
    const loadPoster = async () => {
      try {
        if (!id) return;
        const data = (await getPosterById(id)) as PosterEntity;
        setPoster(data);
      } catch (error) {
        console.error("Erro ao carregar pôster:", error);
        toast.error("Erro ao carregar o pôster");
      } finally {
        setLoading(false);
      }
    };

    loadPoster();
  }, [id]);

  // ✅ parse BR (19,90 / 1.234,56 / número)
  const parseMoneyBR = (value: unknown): number => {
    if (typeof value === "number") return Number.isFinite(value) ? value : 0;
    if (typeof value !== "string") return 0;

    const cleaned = value
      .trim()
      .replace(/\s/g, "")
      .replace(/^r\$/i, "")
      .replace(/\./g, "")
      .replace(",", ".");

    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
  };

  const formatMoneyBR = (n: number) => n.toFixed(2).replace(".", ",");

  const formatDateToDDMMYYYY = (dateStr?: string): string => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "";
    const day = date.getUTCDate().toString().padStart(2, "0");
    const month = (date.getUTCMonth() + 1).toString().padStart(2, "0");
    const year = date.getUTCFullYear();
    return `${day}-${month}-${year}`;
  };

  /**
   * ✅ Migração 1x para o fluxo novo:
   * Se o template antigo não tem dataField, a gente marca com base nos placeholders.
   * Isso NÃO é replace; é só “etiquetar” o template para o fluxo novo funcionar.
   */
  const ensureDataFields = (canvas: fabric.Canvas) => {
    let changed = 0;

    canvas.getObjects().forEach((obj) => {
      if (obj.type !== "textbox") return;

      const tb = obj as FabricTextboxWithField;
      if (tb.dataField) return;

      const t = (tb.text ?? "").trim();

      // placeholders padrão do seu editor
      if (t === "NOME DO PRODUTO") tb.dataField = "name";
      else if (t === "888,88") tb.dataField = "price_regular";
      else if (t === "000,00") tb.dataField = "price_promo";
      else if (t === "888") tb.dataField = "regular_part";
      else if (t === "88") tb.dataField = "decimal_part";
      else if (t === "000") tb.dataField = "regular_promotional_part";
      else if (t === "00") tb.dataField = "decimal_promotional_part";
      else if (t === "87657") tb.dataField = "code";
      else if (t === "7891234567890") tb.dataField = "ean";
      else if (t === "01-01-2023") tb.dataField = "inicio_promo";
      else if (t === "12-12-2024") tb.dataField = "fim_promo";
      else if (t === "20-10-1996") tb.dataField = "data_impressao";

      if (tb.dataField) changed += 1;
    });

    return changed;
  };

  const handleProductSelect = (product: Product) => {
    const canvas = posterCanvasRef.current?.getCanvas();
    if (!canvas) {
      toast.error("Canvas ainda não foi inicializado.");
      return;
    }

    // ✅ garante que seu template antigo passe a ter dataField (fluxo novo funcionando)
    const migrated = ensureDataFields(canvas);

    // Se mesmo assim não existir nenhum dataField, avisa.
    const hasAnyField = canvas.getObjects().some((o) => {
      if (o.type !== "textbox") return false;
      const tb = o as FabricTextboxWithField;
      return Boolean(tb.dataField);
    });

    if (!hasAnyField) {
      toast.error(
        "Seu template não possui campos de produto (dataField). Adicione pelo Editor e salve o cartaz."
      );
      return;
    }

    const precoVenda = parseMoneyBR(product.PRECO_VENDA);
    const precoPromo = parseMoneyBR(product.PRECO_PROMOCAO);
    const hasPromo = precoPromo > 0;

    const vendaFmt = formatMoneyBR(precoVenda);
    const promoFmt = formatMoneyBR(precoPromo);

    const [intVenda, decVenda] = precoVenda.toFixed(2).split(".");
    const [intPromo, decPromo] = precoPromo.toFixed(2).split(".");

    const dataInicioFmt = formatDateToDDMMYYYY(product.DATA_INICIO_PROM);
    const dataFimFmt = formatDateToDDMMYYYY(product.DATA_FIM_PROM);

    const now = new Date();
    const dataImpressaoFmt = `${String(now.getDate()).padStart(2, "0")}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}-${now.getFullYear()}`;

    let updated = 0;

    canvas.getObjects().forEach((obj) => {
      if (obj.type !== "textbox") return;

      const tb = obj as FabricTextboxWithField;
      if (!tb.dataField) return;

      switch (tb.dataField) {
        case "name":
          tb.set("text", product.DESCRICAO_COMPLETA || "");
          updated++;
          break;

        case "code":
          tb.set("text", product.PRODUTO_ID?.toString() || "");
          updated++;
          break;

        case "ean":
          tb.set("text", product.EAN || "");
          updated++;
          break;

        case "price_regular":
          tb.set("text", vendaFmt);
          updated++;
          break;

        case "price_promo":
          tb.set("text", hasPromo ? promoFmt : "");
          updated++;
          break;

        case "regular_part":
          tb.set("text", intVenda);
          updated++;
          break;

        case "decimal_part":
          tb.set("text", decVenda);
          updated++;
          break;

        case "regular_promotional_part":
          tb.set("text", hasPromo ? intPromo : "");
          updated++;
          break;

        case "decimal_promotional_part":
          tb.set("text", hasPromo ? decPromo : "");
          updated++;
          break;

        case "inicio_promo":
          tb.set("text", hasPromo ? dataInicioFmt : "");
          updated++;
          break;

        case "fim_promo":
          tb.set("text", hasPromo ? dataFimFmt : "");
          updated++;
          break;

        case "data_impressao":
          tb.set("text", dataImpressaoFmt);
          updated++;
          break;
      }

      tb.setCoords();
    });

    canvas.requestRenderAll();

    toast.success(
      `Atualizado: ${updated} campos${migrated ? ` (migrou ${migrated})` : ""}`
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <NavBar />
        <div className="flex-1 flex items-center justify-center">
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  if (!poster) {
    return (
      <div className="min-h-screen flex flex-col">
        <NavBar />
        <div className="flex-1 flex items-center justify-center">
          <p>Pôster não encontrado</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />

      <div className="flex-1 bg-muted/30">
        <div className="container py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
                <ArrowLeft size={20} />
              </Button>
              <h1 className="text-2xl font-bold font-display">
                Imprimir Cartaz
              </h1>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="mx-auto w-full max-w-2xl">
              <ProductSearch
                onSelect={handleProductSelect}
                selectedProductCode={poster.selectedProductId}
              />
            </div>

            <div className="flex justify-center w-full">
              <div className="w-full max-w-4xl">
                <PosterCanvas
                  ref={posterCanvasRef}
                  initialData={poster.data}
                  readOnly={true}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintPoster;
