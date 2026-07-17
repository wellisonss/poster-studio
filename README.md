<div align="center">

# 🖼️ Poster Studio

**Editor visual para criar, editar e imprimir cartazes de ofertas de produtos.**

Feito com Vite · React · TypeScript · Tailwind CSS · shadcn/ui · Fabric.js

**100% offline** — roda inteiramente com dados de demonstração (mockados).
Sem back-end, sem banco de dados, sem API externa e sem login.

</div>

---

## 📑 Sumário

- [O que é](#-o-que-é)
- [Capturas de tela](#-capturas-de-tela)
- [Principais funcionalidades](#-principais-funcionalidades)
- [Stack técnica](#-stack-técnica)
- [Arquitetura](#-arquitetura)
- [Fluxo de dados](#-fluxo-de-dados)
- [Modelo de dados](#-modelo-de-dados)
- [Dados mockados](#-dados-mockados)
- [Camada de serviços (API interna)](#-camada-de-serviços-api-interna)
- [Rotas](#-rotas)
- [Páginas em detalhe](#-páginas-em-detalhe)
- [Componentes em detalhe](#-componentes-em-detalhe)
- [O motor do canvas (Fabric.js)](#-o-motor-do-canvas-fabricjs)
- [Campos dinâmicos de produto](#-campos-dinâmicos-de-produto)
- [Preenchimento automático na impressão](#-preenchimento-automático-na-impressão)
- [Exportação e impressão](#-exportação-e-impressão)
- [Sistema de design](#-sistema-de-design)
- [Estrutura de pastas](#-estrutura-de-pastas)
- [Como executar](#-como-executar)
- [Scripts disponíveis](#-scripts-disponíveis)
- [Configuração](#-configuração)
- [Persistência e reset](#-persistência-e-reset)
- [Sobre esta versão (portfólio)](#-sobre-esta-versão-portfólio)
- [Limitações conhecidas](#-limitações-conhecidas)
- [Possíveis próximos passos](#-possíveis-próximos-passos)
- [Licença](#-licença)

---

## 🎯 O que é

O **Poster Studio** resolve uma tarefa comum no varejo: **montar cartazes de preço /
encartes de ofertas**. Em vez de refazer o layout do zero a cada produto, o usuário
monta um **modelo** uma vez, marca onde ficam os dados do produto (nome, preço,
código…) e, na hora de imprimir, apenas **escolhe o produto** — os campos são
preenchidos automaticamente.

O fluxo completo tem três etapas:

1. **Galeria** — onde ficam todos os cartazes salvos.
2. **Editor** — um canvas livre para desenhar o cartaz.
3. **Impressão** — seleciona-se o produto e exporta-se em PNG ou PDF (A4).

Toda a aplicação funciona **sem servidor**: os produtos vêm de um catálogo mockado em
memória e os cartazes são salvos no `localStorage` do navegador.

---

## 📸 Capturas de tela

### Galeria — "Meus Cartazes"
Lista os cartazes salvos. Cada card mostra ações ao passar o mouse (**Editar** /
**Imprimir**) e botões de **Excluir** e **Duplicar**. Há busca por título e o botão
**Novo Cartaz**, sempre disponível.

![Galeria de cartazes](public/captura/01-galeria.png)

### Editor de cartaz
Canvas A4 no centro; à esquerda o painel de campos de produto e a galeria de **Selos e
Adesivos**; no topo a toolbar completa (texto, fontes, imagem, formas, cor, camadas,
grade, histórico, tamanho de fonte).

![Editor de cartaz](public/captura/02-editor.png)

### Impressão — busca de produto
A busca consulta o catálogo mockado e exibe **categoria, código, EAN e preço**. Quando
há promoção, mostra o preço original riscado e o promocional em destaque.

![Impressão — busca de produto](public/captura/03-impressao-busca.png)

### Impressão — cartaz preenchido
Ao selecionar o produto, os campos marcados no cartaz são substituídos pelos dados
reais do item (nome, preço, código…), prontos para exportar.

![Impressão — cartaz preenchido](public/captura/04-impressao-preenchido.png)

---

## ✨ Principais funcionalidades

| Área | Recursos |
|------|----------|
| **Galeria** | Listagem ordenada por atualização, busca por título, duplicação, exclusão com diálogo de confirmação, dois cartazes de exemplo pré-carregados |
| **Editor** | Texto livre; campos de produto; formas (retângulo, círculo, triângulo, linha); upload de imagem do computador; selos SVG prontos; ~18 fontes; seletor de cor (paleta + color picker); ordenação de camadas (frente/trás); grade configurável em cm; desfazer/refazer; ajuste de tamanho de fonte; exclusão de item selecionado; limpar tudo |
| **Impressão** | Busca no catálogo mockado (≥ 3 caracteres), preenchimento automático dos campos, exportação **PNG**, exportação **PDF (A4)** e impressão direta pelo navegador |
| **Persistência** | Cartazes salvos no `localStorage` (sobrevivem ao recarregamento); reset ao limpar o storage |
| **UX** | Notificações (toasts), estados de carregamento, empty states desenhados, página 404 personalizada, layout responsivo |

---

## 🧰 Stack técnica

| Categoria | Tecnologia | Versão |
|-----------|------------|--------|
| Build tool | **Vite** | ^5.4 |
| UI | **React** | ^18.3 |
| Linguagem | **TypeScript** | ^5.5 |
| Estilo | **Tailwind CSS** | ^3.4 |
| Componentes | **shadcn/ui** sobre **Radix UI** | — |
| Canvas | **Fabric.js** | ^5.5 |
| PDF | **jsPDF** | ^3.0 |
| Rotas | **React Router** | ^6.26 |
| Estado assíncrono | **TanStack Query** | ^5.56 |
| Notificações | **Sonner** | ^1.5 |
| Ícones | **lucide-react** | ^0.462 |
| Formulários | **react-hook-form** + **zod** | — |

---

## 🏗 Arquitetura

A aplicação é **self-contained** (apenas frontend). Não há requisições de rede: os
arquivos em `services/` funcionam como uma **fachada de dados** que opera sobre o mock
em memória e o `localStorage`.

```
┌──────────────────────────────────────────────┐
│  React (páginas + componentes)                 │
│   Index · Editor · PrintPoster · NotFound      │
└───────────────┬────────────────────────────────┘
                │ chamam
                ▼
┌──────────────────────────────────────────────┐
│  services/ (fachada de dados)                  │
│   productService.ts    posterService.ts        │
└───────┬───────────────────────┬─────────────────┘
        │ lê                     │ lê/grava
        ▼                        ▼
┌────────────────────┐  ┌────────────────────────┐
│ src/data/          │  │ localStorage            │
│ mockProducts.ts    │  │ "poster-studio:posters" │
│ (120 produtos)     │  │ (cartazes do usuário)   │
└────────────────────┘  └────────────────────────┘
```

> Existe uma pasta irmã `../nestjs-poster-studio` (back-end NestJS de origem), mas ela
> **não é utilizada** por este frontend — que é totalmente independente.

---

## 🔄 Fluxo de dados

1. A página chama uma função de `service` (ex.: `getAllPosters()`).
2. O service lê do mock/`localStorage` e devolve uma `Promise` (com pequeno atraso
   artificial no caso de produtos, para simular latência de rede).
3. O componente atualiza o estado local e renderiza.
4. Ações de escrita (salvar/duplicar/excluir) gravam de volta no `localStorage`.

Não há cache global de produtos nem sincronização — cada consulta lê a fonte
diretamente, o que mantém o comportamento previsível para uma demonstração.

---

## 🧬 Modelo de dados

Definido em [`src/types/poster.ts`](src/types/poster.ts).

### `Product`

```ts
interface Product {
  PRODUTO_ID: number;        // código interno do produto
  DESCRICAO_COMPLETA: string;// nome/descrição exibido no cartaz
  EAN: string;               // código de barras EAN-13
  PRECO_VENDA: number;       // preço regular
  PRECO_PROMOCAO: number;    // preço promocional (0 quando não há promoção)
  DATA_INICIO_PROM: string;  // início da promoção (ISO "AAAA-MM-DD" ou "")
  DATA_FIM_PROM: string;     // fim da promoção (ISO "AAAA-MM-DD" ou "")
  CATEGORIA?: string;        // categoria (ex.: "Mercearia", "Bebidas"…)
}
```

> Os nomes de campos em maiúsculas (`PRODUTO_ID`, `DESCRICAO_COMPLETA`…) são apenas o
> formato adotado pelo tipo — não há qualquer integração real por trás.

### `Poster`

```ts
interface Poster {
  id: string;                // id único
  title: string;             // título exibido na galeria
  thumbnail?: string;        // miniatura (data URL PNG) gerada ao salvar
  data: string;              // JSON serializado do canvas Fabric.js
  createdAt: number;         // timestamp de criação
  updatedAt: number;         // timestamp da última atualização
  selectedProductId?: string;// produto associado (opcional)
}
```

O campo `data` guarda o canvas inteiro (objetos, posições, fontes, cores e os
metadados `dataField`/`id`) como string JSON.

---

## 🗂 Dados mockados

### Produtos — [`src/data/mockProducts.ts`](src/data/mockProducts.ts)

- **120 produtos** genéricos em português, **gerados deterministicamente** (o arquivo é
  estático; foi produzido por um gerador com semente fixa, então o catálogo é sempre o
  mesmo).
- **9 categorias** e sua distribuição:

  | Categoria | Qtd. |
  |-----------|------|
  | Mercearia | 42 |
  | Bebidas | 15 |
  | Limpeza | 14 |
  | Higiene | 10 |
  | Padaria & Frios | 9 |
  | Hortifruti | 8 |
  | Pet | 8 |
  | Casa & Utilidades | 7 |
  | Eletrônicos | 7 |

- **55 produtos com promoção** (preço promocional + datas de início e fim em julho/2026).
- **EAN-13 válidos**: cada produto recebe um código de barras com prefixo `789`,
  sequência zero-padded e **dígito verificador calculado** (algoritmo padrão EAN-13).
- Nenhum nome de marca ou empresa — apenas categorias genéricas, ex.:
  `ARROZ BRANCO TIPO 1 5KG`, `CAFÉ TORRADO E MOÍDO 500G`, `DETERGENTE LÍQUIDO NEUTRO 500ML`.

### Cartazes — `localStorage`

- Persistidos sob a chave **`poster-studio:posters`**.
- Na primeira visita, dois exemplos são semeados automaticamente
  (`Oferta da Semana` e `Super Promoção`), cada um com campos de produto já
  posicionados (nome, preço e código).

---

## 🧩 Camada de serviços (API interna)

### `productService.ts`

| Função | Assinatura | Comportamento |
|--------|-----------|---------------|
| `searchProducts` | `(term: string) => Promise<Product[]>` | Retorna `[]` se o termo tiver menos de 3 caracteres. Se for **numérico**, casa por `PRODUTO_ID` ou `EAN`; caso contrário, casa por `DESCRICAO_COMPLETA` ou `CATEGORIA`. Limita a **25 resultados**. Aplica um atraso de ~220 ms para simular rede. |
| `getAllProducts` | `() => Promise<Product[]>` | Devolve o catálogo completo (com atraso simulado). |
| `getProductById` | `(id: string) => Product \| undefined` | Busca síncrona por `PRODUTO_ID`. |

### `posterService.ts`

| Função | Assinatura | Comportamento |
|--------|-----------|---------------|
| `getAllPosters` | `() => Promise<Poster[]>` | Lê do storage e ordena por `updatedAt` (mais recente primeiro). |
| `getPosterById` | `(id: string) => Promise<Poster \| null>` | Busca por `id`. |
| `savePoster` | `(poster: Omit<Poster,'id'\|'createdAt'\|'updatedAt'>) => Promise<Poster>` | Gera `id` e timestamps, adiciona ao storage. |
| `updatePoster` | `(id, Partial<Poster>) => Promise<Poster \| null>` | Faz merge e atualiza `updatedAt`. |
| `deletePoster` | `(id: string) => Promise<boolean>` | Remove; retorna `false` se não existir. |
| `duplicatePoster` | `(id: string) => Promise<Poster \| null>` | Copia o cartaz, adicionando " (cópia)" ao título. |

Internamente há `readStore()`/`writeStore()` (com fallback para os exemplos semeados
caso o storage esteja vazio ou corrompido) e `generateId()`.

---

## 🧭 Rotas

Definidas em [`src/App.tsx`](src/App.tsx) via React Router.

| Rota | Componente | Descrição |
|------|-----------|-----------|
| `/` | `Index` | Galeria de cartazes |
| `/editor` | `Editor` | Criar um novo cartaz |
| `/editor/:id` | `Editor` | Editar um cartaz existente |
| `/print/:id` | `PrintPoster` | Selecionar produto + exportar/imprimir |
| `*` | `NotFound` | Página 404 |

O `App` também provê `QueryClientProvider`, `TooltipProvider` e os dois `Toaster`
(shadcn + Sonner).

---

## 📄 Páginas em detalhe

### `Index.tsx` — Galeria
Carrega os cartazes com `getAllPosters`, oferece busca por título (filtro em memória) e
um `AlertDialog` de confirmação para exclusão. Renderiza um **empty state** desenhado
quando não há cartazes ou quando a busca não encontra nada.

### `Editor.tsx` — Editor
Se houver `:id`, carrega o cartaz e injeta seu `data` no canvas; caso contrário, começa
em branco. Mantém uma `ref` para o `PosterCanvas` e um título editável. Ao salvar,
extrai `{ json, thumbnail }` do canvas e chama `savePoster` ou `updatePoster`, com
validação (não salva canvas vazio). A sidebar de campos e a toolbar comandam o canvas.

### `PrintPoster.tsx` — Impressão
Abre o cartaz em **modo somente leitura**, exibe o `ProductSearch` e, ao selecionar um
produto, preenche os campos marcados (ver [preenchimento automático](#-preenchimento-automático-na-impressão)).
Cuida do parsing de preço em formato BR e da formatação de datas.

### `NotFound.tsx` — 404
Página de erro estilizada, com link de retorno ao início.

---

## 🎛 Componentes em detalhe

| Componente | Responsabilidade |
|------------|------------------|
| `NavBar` | Cabeçalho fixo com a marca **PosterStudio** e o rótulo "Editor de cartazes". |
| `PosterCard` | Card da galeria: miniatura (ou placeholder), ações de editar/imprimir no hover, excluir e duplicar. |
| `EditorToolbar` | Barra de ferramentas do editor: exportar, desfazer/refazer, texto, seletor de fonte, upload de imagem, formas, cor, camadas, grade e tamanho de fonte. |
| `EditorSidebar` | Painel lateral: título do cartaz, botões para adicionar cada **campo de produto** e a galeria de **Selos e Adesivos** (SVGs em `public/selos/`). |
| `PosterCanvas` | Núcleo de edição sobre Fabric.js (ver seção abaixo). Expõe uma API imperativa via `ref`. |
| `ProductSearch` | Combobox com busca no catálogo mockado; mostra categoria, código, EAN e preço/promoção. |
| `PrintPreview` | Painel opcional com opções de tamanho de papel, orientação e qualidade. |
| `components/ui/*` | Componentes shadcn/ui (Button, Card, Dialog, Select, Popover, Tooltip, etc.). |

---

## 🖌 O motor do canvas (Fabric.js)

O `PosterCanvas` cria um canvas de trabalho em resolução A4 (padrão `1754×2480`),
exibido em escala mantendo a proporção `210:297`. Ele mantém um **histórico** próprio
(pilhas de `past`/`future`) para desfazer/refazer e serializa objetos preservando os
metadados personalizados `dataField` e `id`.

A API imperativa exposta pela `ref` (`PosterCanvasRef`) inclui:

| Método | O que faz |
|--------|-----------|
| `addText()` | Adiciona uma caixa de texto livre |
| `addProductField(field)` | Adiciona um campo de produto marcado com `dataField` |
| `addImage(url)` | Insere uma imagem (URL, data URL ou SVG dos selos) |
| `addShape(shape)` | Adiciona retângulo, círculo, triângulo ou linha |
| `changeFont(font)` / `changeFontSize(n)` | Altera fonte/tamanho do texto selecionado |
| `deleteSelected()` / `clear()` | Remove o item selecionado / limpa tudo |
| `undo()` / `redo()` | Navega no histórico |
| `bringForward()` / `sendBackward()` | Ordena camadas |
| `toggleGrid()` / `changeGridSize(cm)` | Liga/desliga e ajusta a grade (em cm) |
| `export()` | Exporta o canvas como PNG |
| `getCanvas()` | Retorna a instância Fabric |
| `getCanvasData()` | Retorna `{ json, thumbnail }` para salvar |

Também há atalhos de teclado (Delete/Backspace remove o objeto selecionado) e
redimensionamento responsivo do canvas.

---

## 🏷 Campos dinâmicos de produto

Cada campo é uma caixa de texto marcada com um atributo `dataField`. São 12 tipos:

| `dataField` | Campo | Exemplo (placeholder) |
|-------------|-------|-----------------------|
| `name` | Descrição/nome | `NOME DO PRODUTO` |
| `price_regular` | Preço regular | `888,88` |
| `price_promo` | Preço promocional | `000,00` |
| `regular_part` | Parte inteira do preço | `888` |
| `decimal_part` | Parte decimal do preço | `88` |
| `regular_promotional_part` | Parte inteira (promo) | `000` |
| `decimal_promotional_part` | Parte decimal (promo) | `00` |
| `code` | Código do produto | `87657` |
| `ean` | Código de barras | `7891234567890` |
| `inicio_promo` | Início da promoção | `01-01-2023` |
| `fim_promo` | Fim da promoção | `12-12-2024` |
| `data_impressao` | Data de impressão | `20-10-1996` |

Separar preço em "parte inteira" e "parte decimal" permite estilizar os centavos em
tamanho menor — um padrão clássico de cartaz de preço.

---

## 🔁 Preenchimento automático na impressão

Ao selecionar um produto em `PrintPoster`, para cada objeto do canvas que tiver
`dataField` o texto é substituído pelo dado correspondente do produto:

- **Preço** é interpretado com um parser BR (`parseMoneyBR`) que aceita `19,90`,
  `1.234,56`, `R$ 9,99` ou número, e reformatado com vírgula decimal.
- **Partes inteira/decimal** são derivadas de `PRECO_VENDA` / `PRECO_PROMOCAO`.
- **Datas** de promoção são convertidas para `DD-MM-AAAA`.
- **Data de impressão** recebe a data atual.
- Campos de promoção ficam **vazios** quando o produto não tem promoção
  (`PRECO_PROMOCAO === 0`).

Há ainda `ensureDataFields`, uma migração leve que "etiqueta" modelos antigos sem
`dataField` a partir do texto placeholder — garantindo compatibilidade retroativa.

---

## 🖨 Exportação e impressão

- **PNG** — `canvas.toDataURL` gera a imagem e dispara o download.
- **PDF (A4)** — via **jsPDF**: a imagem do canvas é centralizada e escalada em uma
  página A4 retrato; o PDF abre em nova aba.
- **Imprimir** — abre uma janela dedicada com CSS de impressão (`@page A4`, margens
  zeradas) e chama `window.print()`.

---

## 🎨 Sistema de design

Direção visual: **editorial minimalista** — pensado para não ter "cara de template
gerado por IA".

### Tokens de cor (tema claro, HSL) — `src/index.css`

| Token | Valor | Uso |
|-------|-------|-----|
| `--background` | `40 25% 98%` | Fundo off-white quente |
| `--foreground` | `24 10% 12%` | Texto (tinta quase preta) |
| `--card` | `0 0% 100%` | Superfícies/cards |
| `--primary` | `21 89% 40%` | **Acento terracota** (botões, destaques, preço) |
| `--secondary` / `--muted` | `40 14% 93%` | Cinzas quentes neutros |
| `--accent` | `40 16% 91%` | Hover sutil |
| `--destructive` | `0 72% 46%` | Ações destrutivas |
| `--border` / `--input` | `32 14% 87%` | Bordas e campos |
| `--ring` | `21 89% 40%` | Foco |
| `--radius` | `0.625rem` | Raio de canto base |

Há também um tema **escuro** completo (bloco `.dark`), pronto caso um alternador de tema
seja adicionado.

### Tipografia
- **Inter** — interface
- **Poppins** — títulos/marca (classe `font-display`)
- **Fraunces** — serifada editorial (classe `font-serif`)
- Fontes decorativas extras disponíveis no editor (Pacifico, Great Vibes, Titan One,
  Permanent Marker, etc.)

### Selos — `public/selos/`
Cinco adesivos SVG genéricos usados no editor: `oferta`, `promocao`, `novo`,
`desconto`, `combo` — construídos com a paleta do projeto (terracota + tinta).

### Boas práticas aplicadas
Cores sempre via tokens (`bg-background`, `text-foreground`, `border-border`…), um único
acento por interface, ícones lucide consistentes, header com leve blur e transições
discretas.

---

## 📁 Estrutura de pastas

```
poster-studio/
├── public/
│   ├── captura/            # capturas de tela usadas neste README
│   ├── selos/              # selos/adesivos SVG (oferta, promocao, novo, desconto, combo)
│   ├── fonts/              # fontes locais (Poppins, Roboto, Montserrat)
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ui/             # componentes shadcn/ui
│   │   ├── NavBar.tsx
│   │   ├── EditorToolbar.tsx
│   │   ├── EditorSidebar.tsx
│   │   ├── PosterCanvas.tsx
│   │   ├── PosterCard.tsx
│   │   ├── PrintPreview.tsx
│   │   └── ProductSearch.tsx
│   ├── data/
│   │   └── mockProducts.ts # catálogo mockado (120 produtos)
│   ├── hooks/              # use-mobile, use-toast
│   ├── lib/utils.ts        # helper cn()
│   ├── pages/
│   │   ├── Index.tsx       # galeria
│   │   ├── Editor.tsx      # editor
│   │   ├── PrintPoster.tsx # impressão
│   │   └── NotFound.tsx    # 404
│   ├── services/
│   │   ├── productService.ts
│   │   └── posterService.ts
│   ├── types/poster.ts
│   ├── index.css           # tokens de tema + tipografia
│   ├── App.tsx             # rotas + providers
│   └── main.tsx            # bootstrap React
├── index.html
├── tailwind.config.ts
├── vite.config.ts
├── components.json         # config shadcn/ui
├── tsconfig*.json
└── package.json
```

---

## ▶️ Como executar

Requisito: **Node.js 18+**.

```sh
# 1. Instalar dependências
npm install

# 2. Rodar em modo de desenvolvimento
npm run dev
```

A aplicação abre em **http://localhost:3334**.

```sh
# Build de produção + preview local
npm run build
npm run preview
```

---

## 📜 Scripts disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Servidor de desenvolvimento (Vite, porta 3334) |
| `npm run build` | Build de produção em `dist/` |
| `npm run build:dev` | Build em modo desenvolvimento |
| `npm run preview` | Servir o build de produção localmente |
| `npm run lint` | Análise estática (ESLint) |

---

## ⚙️ Configuração

- **Porta do dev server:** `3334` (em `vite.config.ts`).
- **Alias de import:** `@` → `./src` (ex.: `import { Button } from '@/components/ui/button'`).
- **Tailwind:** `darkMode: 'class'`, container centralizado (padding `2rem`, máx.
  `1400px`), cores mapeadas para as variáveis CSS, animações `accordion` e `fade-in`.
- **shadcn/ui:** configurado em `components.json`.

---

## 💾 Persistência e reset

Os cartazes ficam no `localStorage` do navegador, chave **`poster-studio:posters`**.

Para **restaurar os exemplos iniciais**, limpe o storage do site (DevTools →
Application → Local Storage → remover a chave) e recarregue a página — os dois cartazes
de exemplo são semeados novamente. Os produtos são estáticos e não podem ser alterados
pela interface.

---

## 🏷 Sobre esta versão (portfólio)

Este projeto é uma **peça de portfólio** e foi propositalmente preparado para rodar de
forma independente e segura para demonstração:

- **Sem referências a nenhuma empresa** ou marca real.
- **Sem acesso restrito** — todas as funções estão liberadas (não há login nem gate por
  token/hash).
- **Somente dados mockados** — nenhuma chamada de rede, nenhum banco de dados.

Assim, qualquer pessoa consegue clonar, rodar e testar **todos os fluxos** com um único
comando (`npm run dev`).

---

## ⚠️ Limitações conhecidas

- O bundle de produção é grande (Fabric.js + jsPDF) e o Vite emite um aviso de
  *chunk size*; não afeta o funcionamento. Poderia ser resolvido com code-splitting.
- Aparecem avisos de *future flags* do React Router v7 no console — informativos, sem
  impacto.
- As miniaturas dos cartazes de exemplo aparecem como placeholder até que o cartaz seja
  salvo pelo editor (quando a miniatura real é gerada).

---

## 🧭 Possíveis próximos passos

- Alternador de tema claro/escuro (o tema escuro já está definido nos tokens).
- Exportação em lote (vários produtos de uma vez).
- Templates prontos de cartaz.
- Code-splitting para reduzir o tamanho do bundle.

---

## 📄 Licença

MIT.
