# Contexto Atual do Projeto: E-Commerce Frontend

Este documento descreve o estado atual da base de código do frontend do E-Commerce, servindo como ponto de partida (hand-off) para o próximo agente de IA ou desenvolvedor.

> **Referência Principal:** Siga as diretrizes de arquitetura, contratos de API e identidade visual descritas em `sdd-spec.md`.

---

## 1. O que foi feito até o momento

### 🌗 Dark Mode Premium (Refatoração Global)
- Implementado um `ThemeContext` robusto com persistência no `localStorage`.
- O botão de *toggle* (Lua/Sol) foi adicionado nos headers público e de admin.
- **Refatoração Massiva:** Script Node.js (`refactor_darkmode.cjs`) aplicou classes `dark:bg-*`, `dark:border-*` e `dark:text-*` em mais de 30 arquivos.
- *Glassmorphism* (`backdrop-blur`) refinado para `bg-white/80` no modo claro e `dark:bg-slate-950/80` no modo escuro.

### ✒️ Tipografia
- Fonte alterada para **Poppins** globalmente via Google Fonts e `index.css` (divergência intencional do spec que sugeria Plus Jakarta Sans).

### 🛒 Correções de Layout no Checkout
- Aplicado `whitespace-nowrap` e `truncate` em itens da etapa de Revisão para nomes longos não quebrarem o flexbox.

### ⚙️ Painel Admin Melhorado
- **Cupons (`CouponsPage.jsx`):** Estado local de `error` para exibir feedback visual da API.
- **Navegação (`AdminSidebar.jsx` e `AdminHeader.jsx`):** Botão **Sair do Sistema** e **Ir para a Loja** corretamente linkados.

### 🔐 Facilidades de Desenvolvimento
- Mocks de Login Rápido na `LoginPage.jsx` (Customer e Admin) para desenvolvimento sem backend.

### 🐛 Correções Críticas (Sessão Mais Recente)

#### EmptyState padronizado em todas as tabelas do Admin
- **`EmptyState.jsx`** — expandido com ícones `users` (`Users`), `orders` (`PackageSearch`), `search` (`FileSearch`), `coupons` (`Tag`). Fundo do ícone com suporte a dark mode.
- **`UsersPage.jsx`** — adicionado `<EmptyState icon="users" />` quando lista de clientes está vazia, com mensagem contextual diferenciada para busca ativa vs. lista geral vazia.
- **`OrdersPage.jsx`** (admin) — adicionado `<EmptyState icon="orders" />` com mensagem contextual baseada em filtros ativos.
- **`ProductsPage.jsx`** (admin) — adicionado `<EmptyState icon="products" />` com botão de atalho "Adicionar produto" quando o catálogo está vazio (sem busca ativa).

#### Dashboard sem mock silencioso
- **`DashboardPage.jsx`** — removido fallback silencioso para `MOCK_METRICS`. Agora:
  - Exibe **banner de aviso** (ícone `WifiOff` + fundo âmbar) quando o backend não responde, informando o URL esperado (`localhost:8080`).
  - Todos os cards mostram `—` nos valores quando a API está indisponível.
  - Botão **"Tentar novamente"** permite refetch manual sem reload da página.
  - Ícones dos cards têm suporte a dark mode nos backgrounds.

---

## 2. O que a aplicação já possui (Base Line)

- **Auth:** Store Zustand (`useAuth.js`) com `{ user, isAuthenticated, isAdmin, login, logout, loading }` — supre o `AuthContext` do spec via Zustand store.
- **Cart:** Store Zustand (`useCart.js`) com `{ items, itemCount, subtotal, loading, fetchCart, addItem, removeItem, clearCart }` — supre o `CartContext` do spec.
- **Proteção de rotas:** `ProtectedRoute.jsx` com suporte a `role="ADMIN"`.
- **JWT/Refresh:** Axios com interceptors de request (injeção de token) e response (refresh automático no 401).
- **Páginas Públicas:** Home com Carrossel, Listagem de Produtos e Detalhes de Produto.
- **Filtros URL-sync:** `ProductListPage.jsx` sincroniza `search`, `categoryId`, `minPrice`, `maxPrice`, `onSale`, `sortBy`, `page` com query params.
- **Carrinho (Drawer):** Lógica de incremento/decremento corrigida.
- **Checkout:** Fluxo multi-step com `react-hook-form` + `zod`. Cartão envia apenas `cardToken` mock.
- **Admin:** Dashboard, Produtos, Pedidos, Categorias, Clientes e Cupons — todos com EmptyState.
- **EmptyState:** Componente padronizado com ícones: `products`, `orders`, `users`, `search`, `coupons`, `default`.

---

## 3. O que ainda deve ser implementado (Próximos Passos)

De acordo com o `sdd-spec.md`, os itens restantes por prioridade:

#### Itens Médios Resolvidos (Sessão Atual)

- **`ProfilePage.jsx`** — 3 blocos `catch` corrigidos: `onSubmitProfile`, `EnderecosTab.onSave` e `EnderecosTab.handleDelete` agora exibem `err.response?.data?.message` (ou mensagem genérica) via estado local de erro visível ao usuário.
- **`Header.jsx`** — Campo de CEP agora funcional: formata automaticamente (99999-999), chama `shippingApi.quote()` no blur/Enter, exibe card inline com cidade, prazo e custo de frete. Botão X limpa o campo. Ícone vira spinner enquanto carrega.
- **`ProductDetailPage.jsx`** — CEP + frete já estavam implementados ✅ (confirmado em auditoria).
- **`CartItem.jsx`** — Timer de expiração já estava implementado ✅ (confirmado em auditoria).
- **`ProductListPage.jsx`** — Chips de filtros ativos: cada filtro aplicado (busca, categoria, preço mín/máx, promoção) aparece como badge removível individualmente. Botão "Limpar tudo" permanece. Dark mode suportado.
- **`TableSkeleton.jsx`** (NOVO) — Componente `src/components/shared/TableSkeleton.jsx` criado com animação `pulse`, parametrizável por `rows` e `cols`, dark mode nativo.
- **`UsersPage.jsx`**, **`OrdersPage.jsx`**, **`ProductsPage.jsx`** (admin) — `PageLoader` substituído por `<TableSkeleton />` nas tabelas, eliminando layout shift durante carregamento.

### 🟢 Melhoria Contínua (Concluídos)

- **Toast global de erros (Sonner):** Biblioteca `sonner` instalada, `<Toaster />` configurado no `main.jsx` e interceptor do Axios atualizado para disparar `toast.error()` automaticamente para 4xx/5xx e erros de conexão.
- **Focus Trap nos modais:** Refatorado o modal de endereços na `ProfilePage.jsx` para utilizar o `<Dialog>` nativo do shadcn, que já inclui controle acessível de focus trap e teclado.
- **`aria-label` em botões ícone:** Todos os botões do tipo icon-only no Header público, AdminHeader e botões de voltar nas páginas de Detalhe/Formulário receberam as tags `aria-label` apropriadas para acessibilidade.

### 🐛 Correções Extras (Bugs Resolvidos)

- **CartDrawer (Carrinho):** Layout corrigido. A troca de `SheetFooter` por `div` com `flex-col` resolveu o problema onde o subtotal e o botão encavalavam devido aos estilos `sm:flex-row` nativos do footer do Shadcn.
- **CheckoutPage:** Resolvido o travamento (botão desabilitado). Adicionado fallback visual quando `addresses.length === 0`, oferecendo um botão que leva o usuário até a página de Perfil para cadastrar o primeiro endereço.
- **HomePage:** A "Hero Image" da capa, que antes exibia um placeholder texto em uma caixa cinza, foi substituída por uma imagem real do Unsplash com o overlay correto.
- **Dark Mode (Botões e Imagens):** 
  - Resolvido o problema de botões escuros sem contraste no tema dark. Adicionado `text-slate-50` em todos os botões que possuíam o fundo fixo `bg-slate-900`.
  - Imagens de produtos muito escuras no modo escuro resolvidas. A propriedade `mix-blend-multiply` do `ProductCard.jsx` foi anulada via `dark:mix-blend-normal`.

### 🔄 Rebranding (Mudança de Nome)

- O nome da loja foi atualizado globalmente de **SoftCommerce** para **SoftBuy**. As alterações contemplam `Header`, `Footer` (incluindo copyrights e e-mail contato@softbuy.com) e o mock profile do `AdminHeader`.

---

🎉 **Base Line Completa!**
Todos os itens previstos (Críticos, Médios, Melhorias) e bugs visuais reportados foram totalmente implementados e testados. O frontend está pronto e polido seguindo o padrão de design e fluxo do sistema.

---

## 4. Arquitetura de Estado Global

| Necessidade | Solução Implementada | Arquivo |
|-------------|---------------------|---------|
| Auth (user, login, logout) | Zustand store | `src/hooks/useAuth.js` |
| Cart (items, add, remove) | Zustand store | `src/hooks/useCart.js` |
| Theme (dark/light) | React Context + localStorage | `src/context/ThemeContext.jsx` |

> **Nota para o agente:** O `AuthContext` e `CartContext` do spec foram implementados como Zustand stores nos hooks — padrão equivalente e mais performático. Não criar providers duplicados.

---

**Ponto de Partida para o Agente:** Leia os arquivos `sdd-spec.md`, este `current-context.md`, o `index.css` e comece checando o terminal/logs da aplicação se algo quebrou após as extensas refatorações de design. Tudo está funcional até este momento.
