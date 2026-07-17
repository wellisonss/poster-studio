import React, {
  useEffect,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";
import { fabric } from "fabric";
import { toast } from "sonner";
import { FileDown, Printer, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import EditorToolbar from "@/components/EditorToolbar";
import { jsPDF } from "jspdf";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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

interface PosterCanvasProps {
  width?: number;
  height?: number;
  initialData?: string;
  readOnly?: boolean;
  onCanvasInitialized?: (canvas: fabric.Canvas) => void;
  onCanvasChange?: (canvas: fabric.Canvas) => void;
}

export interface PosterCanvasRef {
  addText: () => void;
  addProductField: (field: DataField) => void;
  addImage: (imageUrl: string) => void;
  addShape: (shape: "rect" | "circle" | "triangle" | "line") => void;
  export: () => void;
  clear: () => void;
  undo: () => void;
  redo: () => void;
  deleteSelected: () => void;
  changeFont: (font: string) => void;
  changeFontSize: (size: number) => void;
  bringForward: () => void;
  sendBackward: () => void;
  canUndo: boolean;
  canRedo: boolean;
  getCanvas: () => fabric.Canvas | null;
  getCanvasData: () => { json: object; thumbnail: string } | null;
  toggleGrid: () => void;
  showGrid: boolean;
  changeGridSize: (size: number) => void;
  gridSize: number;
}

type FabricTextboxWithField = fabric.Textbox & { dataField?: DataField };
type FabricLineWithId = fabric.Line & { id?: string };

const PosterCanvas = forwardRef<PosterCanvasRef, PosterCanvasProps>(
  (
    {
      width = 1754,
      height = 2480,
      initialData,
      readOnly = false,
      onCanvasInitialized,
      onCanvasChange,
    },
    ref
  ) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const [canUndo, setCanUndo] = useState(false);
    const [canRedo, setCanRedo] = useState(false);

    const [selectedFont, setSelectedFont] = useState("Poppins");
    const [selectedColor, setSelectedColor] = useState("#1F2937");
    const [selectedFontSize, setSelectedFontSize] = useState(24);

    const historyRef = useRef<{ past: string[]; future: string[] }>({
      past: [],
      future: [],
    });

    const [showGrid, setShowGrid] = useState(false);
    const [gridSize, setGridSize] = useState(1);

    const calculateCanvasSize = () => {
      if (!containerRef.current) return { width: 0, height: 0 };

      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;

      const scale = Math.min(containerWidth / 595, containerHeight / 842);

      return {
        width: 595 * scale,
        height: 842 * scale,
      };
    };

    const saveToHistory = () => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      // ✅ garante que dataField e id vão no JSON
      const json = JSON.stringify(canvas.toJSON(["dataField", "id"]));
      historyRef.current.past.push(json);
      historyRef.current.future = [];

      setCanUndo(historyRef.current.past.length > 1);
      setCanRedo(historyRef.current.future.length > 0);
    };

    const handleUndo = () => {
      if (historyRef.current.past.length <= 1) return;

      const current = historyRef.current.past.pop();
      if (current) historyRef.current.future.push(current);

      const previous = historyRef.current.past[historyRef.current.past.length - 1];
      const canvas = fabricCanvasRef.current;

      if (previous && canvas) {
        canvas.loadFromJSON(previous, () => canvas.renderAll());
      }

      setCanUndo(historyRef.current.past.length > 1);
      setCanRedo(historyRef.current.future.length > 0);
    };

    const handleRedo = () => {
      if (historyRef.current.future.length === 0) return;

      const next = historyRef.current.future.pop();
      const canvas = fabricCanvasRef.current;

      if (next && canvas) {
        historyRef.current.past.push(next);
        canvas.loadFromJSON(next, () => canvas.renderAll());
      }

      setCanUndo(historyRef.current.past.length > 1);
      setCanRedo(historyRef.current.future.length > 0);
    };

    // Initialize canvas
    useEffect(() => {
      if (!canvasRef.current || !containerRef.current) return;

      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
      }

      const { width: canvasWidth, height: canvasHeight } = calculateCanvasSize();

      const canvas = new fabric.Canvas(canvasRef.current, {
        width: canvasWidth,
        height: canvasHeight,
        backgroundColor: "#ffffff",
        selection: !readOnly,
        preserveObjectStacking: true,
        textBaseline: "middle",
        renderOnAddRemove: true,
      });

      fabricCanvasRef.current = canvas;

      const handleResize = () => {
        if (!containerRef.current) return;
        const { width: newWidth, height: newHeight } = calculateCanvasSize();
        canvas.setWidth(newWidth);
        canvas.setHeight(newHeight);
        canvas.renderAll();
      };

      handleResize();
      window.addEventListener("resize", handleResize);

      if (onCanvasInitialized) onCanvasInitialized(canvas);

      const addSampleElements = () => {
        const nameText = new fabric.Textbox("NOME DO PRODUTO", {
          left: canvas.width! / 2,
          top: canvas.height! * 0.2,
          width: canvas.width! * 0.8,
          fontSize: selectedFontSize * 1.5,
          fontWeight: "bold",
          fontFamily: "Poppins",
          originX: "center",
          textAlign: "center",
          fill: selectedColor,
        }) as FabricTextboxWithField;
        nameText.dataField = "name";

        const priceText = new fabric.Textbox("888,88", {
          left: canvas.width! / 2,
          top: canvas.height! * 0.4,
          width: canvas.width! * 0.4,
          fontSize: selectedFontSize * 2,
          fontWeight: "bold",
          fontFamily: "Poppins",
          originX: "center",
          textAlign: "center",
          fill: "#EF4444",
        }) as FabricTextboxWithField;
        priceText.dataField = "price_regular";

        const codeText = new fabric.Textbox("87657", {
          left: canvas.width! / 2,
          top: canvas.height! * 0.6,
          width: canvas.width! * 0.3,
          fontSize: selectedFontSize,
          fontFamily: "Poppins",
          originX: "center",
          textAlign: "center",
          fill: "#4B5563",
        }) as FabricTextboxWithField;
        codeText.dataField = "code";

        canvas.add(nameText, priceText, codeText);
        canvas.renderAll();
      };

      if (initialData) {
        try {
          const parsedData = JSON.parse(initialData) as { objects?: unknown[] };
          if (!parsedData?.objects) throw new Error("Dados inválidos");

          canvas.loadFromJSON(parsedData, () => {
            canvas.getObjects().forEach((obj) => {
              if (obj.type === "textbox") {
                const tb = obj as FabricTextboxWithField;
                if (typeof tb.fontSize === "number") {
                  tb.set({ fontSize: tb.fontSize, breakWords: true, wordWrap: true });
                }
              }
            });

            canvas.renderAll();
            setTimeout(() => saveToHistory(), 300);
          });
        } catch (error) {
          console.error("Error loading canvas data:", error);
          toast.error("Erro ao carregar o cartaz.");
          addSampleElements();
          setTimeout(() => saveToHistory(), 100);
        }
      } else {
        addSampleElements();
        setTimeout(() => saveToHistory(), 100);
      }

      if (readOnly) {
        canvas.selection = false;
        canvas.forEachObject((obj) => {
          obj.selectable = false;
          obj.evented = false;
        });
      }

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Delete" || e.key === "Backspace") {
          const activeObject = canvas.getActiveObject();
          if (activeObject) {
            canvas.remove(activeObject);
            canvas.renderAll();
            saveToHistory();
          }
        }
      };
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        canvas.dispose();
        fabricCanvasRef.current = null;
        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("resize", handleResize);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [readOnly, onCanvasInitialized]);

    // Canvas operations
    const handleAddText = () => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const text = new fabric.Textbox("Digite seu texto aqui", {
        left: canvas.width! / 2,
        top: canvas.height! / 2,
        width: canvas.width! * 0.8,
        fontSize: selectedFontSize,
        textAlign: "center",
        originX: "center",
        fill: selectedColor,
        fontFamily: selectedFont,
        editable: true,
        breakWords: true,
        wordWrap: true,
        maxWidth: canvas.width! * 0.8,
      });

      canvas.add(text);
      canvas.setActiveObject(text);
      canvas.renderAll();
      saveToHistory();
    };

    const handleAddProductField = (field: DataField) => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      let text = "";
      let fontSize = selectedFontSize;
      let fontWeight: string | number = "400";
      let fill = selectedColor;
      let top = canvas.height! * 0.2;
      let boxWidth = canvas.width! * 0.8;

      switch (field) {
        case "name":
          text = "NOME DO PRODUTO";
          fontSize = selectedFontSize * 1.5;
          fontWeight = "bold";
          top = canvas.height! * 0.2;
          boxWidth = canvas.width! * 0.8;
          break;

        case "price_regular":
          text = "888,88";
          fontSize = selectedFontSize * 2;
          fontWeight = "bold";
          fill = "#EF4444";
          top = canvas.height! * 0.4;
          boxWidth = canvas.width! * 0.4;
          break;

        case "price_promo":
          text = "000,00";
          fontSize = selectedFontSize * 2;
          fontWeight = "bold";
          fill = "#EF4444";
          top = canvas.height! * 0.4;
          boxWidth = canvas.width! * 0.4;
          break;

        case "regular_part":
          text = "888";
          fontSize = selectedFontSize * 2;
          fontWeight = "bold";
          fill = "#EF4444";
          top = canvas.height! * 0.4;
          boxWidth = canvas.width! * 0.4;
          break;

        case "decimal_part":
          text = "88";
          fontSize = selectedFontSize * 2;
          fontWeight = "bold";
          fill = "#EF4444";
          top = canvas.height! * 0.4;
          boxWidth = canvas.width! * 0.2;
          break;

        case "regular_promotional_part":
          text = "000";
          fontSize = selectedFontSize * 2;
          fontWeight = "bold";
          fill = "#EF4444";
          top = canvas.height! * 0.4;
          boxWidth = canvas.width! * 0.2;
          break;

        case "decimal_promotional_part":
          text = "00";
          fontSize = selectedFontSize * 2;
          fontWeight = "bold";
          fill = "#EF4444";
          top = canvas.height! * 0.4;
          boxWidth = canvas.width! * 0.2;
          break;

        case "code":
          text = "87657";
          fontSize = selectedFontSize;
          top = canvas.height! * 0.6;
          boxWidth = canvas.width! * 0.3;
          break;

        case "ean":
          text = "7891234567890";
          fontSize = selectedFontSize;
          top = canvas.height! * 0.7;
          boxWidth = canvas.width! * 0.5;
          break;

        case "inicio_promo":
          text = "01-01-2023";
          fontSize = selectedFontSize;
          top = canvas.height! * 0.8;
          boxWidth = canvas.width! * 0.4;
          break;

        case "fim_promo":
          text = "12-12-2024";
          fontSize = selectedFontSize;
          top = canvas.height! * 0.83;
          boxWidth = canvas.width! * 0.4;
          break;

        case "data_impressao":
          text = "20-10-1996";
          fontSize = selectedFontSize;
          top = canvas.height! * 0.88;
          boxWidth = canvas.width! * 0.4;
          break;

        default:
          return;
      }

      const textbox = new fabric.Textbox(text, {
        left: canvas.width! / 2,
        top,
        width: boxWidth,
        fontSize,
        fontWeight,
        textAlign: "center",
        originX: "center",
        fill,
        fontFamily: selectedFont,
        editable: true,
        breakWords: true,
        wordWrap: true,
        maxWidth: boxWidth,
      }) as FabricTextboxWithField;

      // ✅ regra nova: marca o campo
      textbox.dataField = field;

      canvas.add(textbox);
      canvas.setActiveObject(textbox);
      canvas.renderAll();
      saveToHistory();
    };

    const handleAddImage = (imageUrl: string) => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      fabric.Image.fromURL(imageUrl, (img) => {
        const maxWidth = canvas.width! * 0.8;
        const maxHeight = canvas.height! * 0.8;

        const scale = Math.min(maxWidth / img.width!, maxHeight / img.height!);

        img.scale(scale);

        img.set({
          left: (canvas.width! - img.width! * scale) / 2,
          top: (canvas.height! - img.height! * scale) / 2,
          selectable: true,
          hasControls: true,
          lockScalingFlip: true,
        });

        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.renderAll();
        saveToHistory();
      });
    };

    const handleAddShape = (shape: "rect" | "circle" | "triangle" | "line") => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      let fabricObject: fabric.Object;

      switch (shape) {
        case "rect":
          fabricObject = new fabric.Rect({
            left: 400,
            top: 400,
            width: 100,
            height: 100,
            fill: "#EF4444",
            originX: "center",
            originY: "center",
          });
          break;
        case "circle":
          fabricObject = new fabric.Circle({
            left: 400,
            top: 400,
            radius: 50,
            fill: "#EF4444",
            originX: "center",
            originY: "center",
          });
          break;
        case "triangle":
          fabricObject = new fabric.Triangle({
            left: 400,
            top: 400,
            width: 100,
            height: 100,
            fill: "#EF4444",
            originX: "center",
            originY: "center",
          });
          break;
        case "line":
          fabricObject = new fabric.Line([100, 100, 300, 100], {
            stroke: selectedColor,
            strokeWidth: 2,
            originX: "center",
            originY: "center",
          });
          break;
        default:
          return;
      }

      canvas.add(fabricObject);
      canvas.setActiveObject(fabricObject);
      canvas.renderAll();
      saveToHistory();
    };

    const handleExport = () => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const dataURL = canvas.toDataURL({ format: "png", quality: 1 });

      const link = document.createElement("a");
      link.download = "cartaz.png";
      link.href = dataURL;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Cartaz exportado com sucesso!");
    };

    const handleClear = () => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      canvas.clear();
      canvas.backgroundColor = "#ffffff";
      canvas.renderAll();
      saveToHistory();
    };

    const handleDeleteSelected = () => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const activeObject = canvas.getActiveObject();
      if (activeObject) {
        canvas.remove(activeObject);
        canvas.renderAll();
        saveToHistory();
      }
    };

    const handleFontChange = (font: string) => {
      setSelectedFont(font);

      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const activeObject = canvas.getActiveObject();
      if (activeObject?.type === "textbox") {
        const textbox = activeObject as fabric.Textbox;
        textbox.set({ fontFamily: font, fontWeight: "400" });
        canvas.renderAll();
        saveToHistory();
      }
    };

    const handleFontSizeChange = (size: number) => {
      setSelectedFontSize(size);

      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const activeObject = canvas.getActiveObject();
      if (activeObject?.type === "textbox") {
        const textbox = activeObject as fabric.Textbox;
        textbox.set({ fontSize: size });
        canvas.renderAll();
        saveToHistory();
      }
    };

    const handleColorChange = (color: string) => {
      setSelectedColor(color);

      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const activeObject = canvas.getActiveObject();
      if (activeObject) {
        activeObject.set("fill", color);
        canvas.renderAll();
        saveToHistory();
      }
    };

    const handlePrint = () => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const dataURL = canvas.toDataURL({ format: "png", multiplier: 1 });

      const printWindow = window.open("", "_blank");
      if (!printWindow) return;

      printWindow.document.write(`
        <html>
          <head>
            <title>Imprimir Cartaz</title>
            <style>
              @media print {
                @page { size: a4; margin: 0; }
                body { margin: 0; padding: 0; width: 210mm; height: 297mm; }
                img { width: 210mm; height: 297mm; object-fit: contain; }
              }
              @media screen {
                body {
                  margin: 0;
                  padding: 0;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  min-height: 100vh;
                  background: #f3f4f6;
                }
                img {
                  width: 210mm;
                  height: 297mm;
                  object-fit: contain;
                  box-shadow: 0 0 10px rgba(0,0,0,0.1);
                }
              }
            </style>
          </head>
          <body>
            <img src="${dataURL}" onload="window.print();window.close()" />
          </body>
        </html>
      `);
      printWindow.document.close();
    };

    const handleExportPDF = () => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const dataURL = canvas.toDataURL({ format: "png", multiplier: 1 });

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const img = new Image();
      img.src = dataURL;

      img.onload = () => {
        const imgWidth = img.width;
        const imgHeight = img.height;

        const scale = Math.min(pageWidth / imgWidth, pageHeight / imgHeight);

        const scaledWidth = imgWidth * scale;
        const scaledHeight = imgHeight * scale;

        const xOffset = (pageWidth - scaledWidth) / 2;
        const yOffset = (pageHeight - scaledHeight) / 2;

        pdf.addImage(
          dataURL,
          "PNG",
          xOffset,
          yOffset,
          scaledWidth,
          scaledHeight,
          "",
          "FAST"
        );

        const pdfBlob = pdf.output("blob");
        const pdfUrl = URL.createObjectURL(pdfBlob);
        window.open(pdfUrl, "_blank");
        setTimeout(() => URL.revokeObjectURL(pdfUrl), 2000);
      };
    };

    const handleBringForward = () => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const activeObject = canvas.getActiveObject();
      if (!activeObject) return;

      const objects = canvas.getObjects();
      const index = objects.indexOf(activeObject);
      if (index < objects.length - 1) {
        canvas.moveTo(activeObject, index + 1);
        canvas.renderAll();
        saveToHistory();
      }
    };

    const handleSendBackward = () => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const activeObject = canvas.getActiveObject();
      if (!activeObject) return;

      const objects = canvas.getObjects();
      const index = objects.indexOf(activeObject);
      if (index > 0) {
        canvas.moveTo(activeObject, index - 1);
        canvas.renderAll();
        saveToHistory();
      }
    };

    const drawGrid = () => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const w = canvas.width ?? 0;
      const h = canvas.height ?? 0;

      canvas
        .getObjects()
        .filter((obj) => (obj as FabricLineWithId).id === "grid")
        .forEach((obj) => canvas.remove(obj));

      if (!showGrid) {
        canvas.renderAll();
        return;
      }

      const pixelSize = gridSize * 37.8;

      for (let i = 0; i < w; i += pixelSize) {
        const line = new fabric.Line([i, 0, i, h], {
          stroke: "#e5e7eb",
          strokeWidth: 1,
          selectable: false,
          evented: false,
        }) as FabricLineWithId;

        line.id = "grid";
        canvas.add(line);
      }

      for (let i = 0; i < h; i += pixelSize) {
        const line = new fabric.Line([0, i, w, i], {
          stroke: "#e5e7eb",
          strokeWidth: 1,
          selectable: false,
          evented: false,
        }) as FabricLineWithId;

        line.id = "grid";
        canvas.add(line);
      }

      // manda pro fundo
      canvas
        .getObjects()
        .filter((obj) => (obj as FabricLineWithId).id === "grid")
        .forEach((obj) => canvas.sendToBack(obj));

      canvas.renderAll();
    };

    useEffect(() => {
      drawGrid();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showGrid, gridSize]);

    const toggleGrid = () => setShowGrid((v) => !v);
    const changeGridSize = (size: number) => setGridSize(size);

    useImperativeHandle(ref, () => ({
      addText: handleAddText,
      addProductField: handleAddProductField,
      addImage: handleAddImage,
      addShape: handleAddShape,
      export: handleExport,
      clear: handleClear,
      undo: handleUndo,
      redo: handleRedo,
      deleteSelected: handleDeleteSelected,
      changeFont: handleFontChange,
      changeFontSize: handleFontSizeChange,
      bringForward: handleBringForward,
      sendBackward: handleSendBackward,
      canUndo,
      canRedo,
      getCanvas: () => fabricCanvasRef.current,
      getCanvasData: () => {
        const canvas = fabricCanvasRef.current;
        if (!canvas) return null;

        const json = canvas.toJSON(["dataField", "id"]);
        const thumbnail = canvas.toDataURL();
        return { json, thumbnail };
      },
      toggleGrid,
      showGrid,
      changeGridSize,
      gridSize,
    }));

    // Listener de mudanças (sem duplicar evento e sem salvar em loop)
    useEffect(() => {
      const canvas = fabricCanvasRef.current;
      if (!canvas) return;

      const handleChange = () => {
        if (onCanvasChange) onCanvasChange(canvas);
        saveToHistory();
      };

      canvas.on("object:modified", handleChange);
      canvas.on("object:added", handleChange);
      canvas.on("object:removed", handleChange);

      return () => {
        canvas.off("object:modified", handleChange);
        canvas.off("object:added", handleChange);
        canvas.off("object:removed", handleChange);
      };
       
    }, [onCanvasChange]);

    return (
      <div className="flex flex-col gap-4">
        {readOnly && (
          <div className="flex justify-end gap-2 print-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button onClick={handlePrint} size="sm" variant="ghost">
                    <Printer className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Imprimir</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" onClick={handleExport} size="sm">
                    <FileDown className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Exportar como imagem</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" onClick={handleExportPDF} size="sm">
                    <FileText className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Exportar como PDF</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}

        {!readOnly && (
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <EditorToolbar
                onAddText={handleAddText}
                onAddProductField={handleAddProductField}
                onAddImage={handleAddImage}
                onAddShape={handleAddShape}
                onExport={handleExport}
                onClear={handleClear}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onDeleteSelected={handleDeleteSelected}
                onFontChange={handleFontChange}
                onFontSizeChange={handleFontSizeChange}
                onColorChange={handleColorChange}
                onBringForward={handleBringForward}
                onSendBackward={handleSendBackward}
                onToggleGrid={toggleGrid}
                showGrid={showGrid}
                onGridSizeChange={changeGridSize}
                gridSize={gridSize}
                canUndo={canUndo}
                canRedo={canRedo}
                selectedFont={selectedFont}
                selectedColor={selectedColor}
                selectedFontSize={selectedFontSize}
              />
            </div>
          </div>
        )}

        <div
          ref={containerRef}
          className="flex justify-center items-center w-full"
          style={{
            aspectRatio: "210/297",
            maxWidth: "800px",
            margin: "0 auto",
            backgroundColor: "#ffffff",
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.2)",
          }}
        >
          <canvas
            ref={canvasRef}
            style={{
              width: "100%",
              height: "100%",
            }}
          />
        </div>
      </div>
    );
  }
);

PosterCanvas.displayName = "PosterCanvas";

export default PosterCanvas;
