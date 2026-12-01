# WEB DESIGNER AI PRO — Arquitetura Visual & Padrões Aplicados

Projeto: **Edi Carlos Fragoso — Corretor de Imóveis (CRECI-SC 69137-F | Caçador e região, SC)**

## 1. Direção Estética & Referências Internacionais
- **Referências estudadas**: Estúdios internacionais premiados no Awwwards, FWA e CSS Design Awards (Locomotive, Studio Freight, Immersive Garden, Sotheby's International Realty, Architectural Digest).
- **Conceito Editorial**: Galeria Arquitetônica & Consultoria Patrimonial. Superfícies amplas em Alabastro Arquitetônico (`#F7F6F3`), galerias em Branco Puro (`#FFFFFF`) e bandas noturnas em Obsidiana (`#0C0D0F`) com acento em Bronze Arquitetônico (`#8C6D46` / `#A68456`).
- **Disciplina 60-30-10**: 60% campo neutro, 30% superfícies estruturais com divisórias hairline (`1px`), 10% acento concentrado em CTAs e controles ativos.

## 2. Sistema Tipográfico (Regra 2 + 1)
- **Display / Títulos**: `Cormorant Garamond` (500, 600) com `text-wrap: balance`.
- **Corpo / Interface**: `Plus Jakarta Sans` (400, 500, 600).
- **Dados / Métricas / Códigos**: `JetBrains Mono` com `tabular-nums` para valores, metragens (`m²`), códigos e tabelas administrativas.

## 3. Bibliotecas & Componentes Inspirados
- **Motion (`motion/react`)**:
  - `MotionConfig reducedMotion="user"` global (acessibilidade `prefers-reduced-motion`).
  - Parallax multi-camada no Hero (`useScroll` + `useTransform` exclusivamente em `transform` e `opacity`).
  - Split-text / revelação editorial com máscara (`overflow-hidden` + `y` settling `cubic-bezier(0.16, 1, 0.3, 1)`).
  - Contadores animados (`tabular-nums`) acionados na entrada em viewport.
  - Transições fluidas em modais, drawers e filtros segmentados (`layoutId`).
- **Padrões inspirados em React Bits, Magic UI, Aceternity UI e 21st.dev**:
  - Botões arredondados táteis com efeito shimmer/sheen sutil e elevação suave em 150ms.
  - Revelação progressiva de imagens com máscara de abertura suave.
  - Barra superior minimalista em 3 zonas (Wordmark único · Links de navegação · CTA WhatsApp).
  - Metadados sem pílulas decorativas (texto limpo separado por `·`).
  - Ações flutuantes oficiais no canto inferior direito (WhatsApp + Instagram com SVGs oficiais) e conciergem virtual humanizada no canto inferior esquerdo (**Clara**).

## 4. Regras de Execução & Qualidade
- Nenhum dado fictício simulado como imóvel real; vitrine conectada em tempo real ao Cloud Firestore.
- Todos os uploads tratados exclusivamente via `/api/upload` com **Vercel Blob** (`@vercel/blob`).
- Zero `localStorage` como banco de dados.
- Imagens resilientes com `referrerPolicy="no-referrer"` e fallback arquitetônico elegante.
