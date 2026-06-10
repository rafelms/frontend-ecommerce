# SDD Spec — E-Commerce Platform Frontend
> Documento de especificação para agente de IA desenvolver o frontend completo.
> Leia este arquivo inteiro antes de escrever qualquer linha de código.

---

## 1. Visão Geral

Plataforma de e-commerce full-stack com duas áreas distintas:
- **Área do Cliente (B2C)** — navegação, carrinho, checkout e painel do usuário
- **Área do Admin (Backoffice)** — dashboard, gestão de produtos, pedidos, clientes, categorias e cupons

---

## 2. Stack Tecnológica

```
Framework:     React 18+ com Vite
Linguagem:     JavaScript (ou TypeScript se preferir)
Estilização:   Tailwind CSS + shadcn/ui
HTTP Client:   Axios
Roteamento:    React Router DOM v6
Estado Global: Context API ou Zustand (auth + carrinho)
Formulários:   React Hook Form + Zod
Ícones:        Lucide React
```

### Instalação base
```bash
npm create vite@latest ecommerce-web -- --template react
cd ecommerce-web
npm install
npm install axios react-router-dom @hookform/resolvers zod react-hook-form
npm install lucide-react zustand
npx shadcn@latest init
```

### Configuração do shadcn (`components.json`)
```json
{
  "style": "default",
  "rsc": false,
  "tsx": false,
  "tailwind": {
    "baseColor": "slate",
    "cssVariables": true
  }
}
```

---

## 3. Identidade Visual

### Diretrizes obrigatórias
- **Paleta:** Tons pastéis com transparência — sem cores vibrantes ou saturadas
- **Estilo:** Soft/refinado, sem chamar muita atenção, limpo e funcional
- **Fundo:** Branco ou cinza muito claro (`slate-50`/`gray-50`)
- **Cards:** `bg-white/80` com `backdrop-blur-sm` e `border border-slate-100`
- **Botões primários:** Cor sólida suave (ex: `slate-800` ou `stone-700`) — sem gradientes chamativos
- **Sombras:** Sutis — `shadow-sm` ou `shadow-md`, nunca `shadow-xl` em elementos comuns
- **Tipografia:** Fonte refinada — sugestão: `Geist`, `DM Sans` ou `Plus Jakarta Sans`
- **Bordas:** `rounded-xl` nos cards, `rounded-lg` nos botões e inputs
- **Espaçamento:** Generoso — prefira `gap-6`, `p-6`, `py-8`

### Tokens de cor sugeridos (Tailwind)
```
Primário:    slate-800
Secundário:  slate-500
Background:  slate-50
Card:        white com opacity 80%
Borda:       slate-100 / slate-200
Texto:       slate-900 (títulos), slate-600 (corpo), slate-400 (placeholder)
Erro:        rose-400
Sucesso:     emerald-400
Aviso:       amber-400
```

---

## 4. Estrutura de Pastas

```
src/
├── api/
│   ├── axios.js              # instância configurada com interceptors JWT
│   └── endpoints/
│       ├── auth.js
│       ├── products.js
│       ├── categories.js
│       ├── cart.js
│       ├── orders.js
│       ├── shipping.js
│       ├── coupons.js
│       ├── user.js
│       └── admin/
│           ├── dashboard.js
│           ├── products.js
│           ├── orders.js
│           ├── users.js
│           ├── categories.js
│           └── coupons.js
├── components/
│   ├── ui/                   # shadcn components (auto-gerados)
│   ├── layout/
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── AdminSidebar.jsx
│   │   └── AdminHeader.jsx
│   ├── product/
│   │   ├── ProductCard.jsx
│   │   ├── ProductGrid.jsx
│   │   ├── ProductFilters.jsx
│   │   └── ProductCarousel.jsx
│   ├── cart/
│   │   ├── CartDrawer.jsx
│   │   └── CartItem.jsx
│   └── shared/
│       ├── PageLoader.jsx
│       ├── EmptyState.jsx
│       ├── Pagination.jsx
│       └── ProtectedRoute.jsx
├── context/
│   ├── AuthContext.jsx
│   └── CartContext.jsx
├── hooks/
│   ├── useAuth.js
│   ├── useCart.js
│   └── useDebounce.js
├── pages/
│   ├── public/
│   │   ├── HomePage.jsx
│   │   ├── ProductListPage.jsx
│   │   ├── ProductDetailPage.jsx
│   │   ├── LoginPage.jsx
│   │   └── RegisterPage.jsx
│   ├── customer/
│   │   ├── CheckoutPage.jsx
│   │   ├── OrdersPage.jsx
│   │   ├── OrderDetailPage.jsx
│   │   └── ProfilePage.jsx
│   └── admin/
│       ├── DashboardPage.jsx
│       ├── ProductsPage.jsx
│       ├── ProductFormPage.jsx
│       ├── OrdersPage.jsx
│       ├── OrderDetailPage.jsx
│       ├── UsersPage.jsx
│       ├── UserDetailPage.jsx
│       ├── CategoriesPage.jsx
│       └── CouponsPage.jsx
├── router/
│   └── index.jsx
└── main.jsx
```

---

## 5. Configuração do Axios

```javascript
// src/api/axios.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
});

// Injeta o token JWT em todo request autenticado
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor de resposta — trata 401 redirecionando para login
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post('http://localhost:8080/api/auth/refresh', { refreshToken });
        localStorage.setItem('accessToken', data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

---

## 6. Contratos da API (Endpoints + JSON)

### 6.1 Auth — `/api/auth`

#### POST `/api/auth/register`
```json
// Request
{
  "name": "Rafael Silva",
  "email": "rafael@email.com",
  "password": "senha123",
  "phone": "63999999999"
}

// Response 201
{
  "accessToken": "eyJ...",
  "refreshToken": "eyJ...",
  "userId": 1,
  "name": "Rafael Silva",
  "email": "rafael@email.com",
  "role": "CUSTOMER"
}
```

#### POST `/api/auth/login`
```json
// Request
{ "email": "rafael@email.com", "password": "senha123" }

// Response 200 — mesmo shape de register
```

#### POST `/api/auth/refresh`
```json
// Request
{ "refreshToken": "eyJ..." }

// Response 200 — mesmo shape de register
```

---

### 6.2 Produtos — `/api/products`

#### GET `/api/products`
```
Query params: search, categoryId, minPrice, maxPrice, onSale, sortBy (price_asc | price_desc | newest), page, size
```
```json
// Response 200
{
  "content": [
    {
      "id": 1,
      "name": "Tênis Runner Pro",
      "slug": "tenis-runner-pro",
      "price": 299.90,
      "promotionalPrice": 249.90,
      "primaryImageUrl": "https://...",
      "availableStock": 15,
      "categoryName": "Calçados"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 45,
  "totalPages": 3,
  "last": false
}
```

#### GET `/api/products/on-sale`
```
Query params: page, size
Response: mesmo shape paginado acima
```

#### GET `/api/products/{slug}`
```json
// Response 200
{
  "id": 1,
  "name": "Tênis Runner Pro",
  "slug": "tenis-runner-pro",
  "description": "Descrição detalhada...",
  "price": 299.90,
  "promotionalPrice": 249.90,
  "sku": "TEN-001",
  "availableStock": 15,
  "isActive": true,
  "category": { "id": 2, "name": "Calçados", "slug": "calcados", "children": [] },
  "images": [
    { "id": 1, "url": "https://...", "isPrimary": true, "displayOrder": 0 },
    { "id": 2, "url": "https://...", "isPrimary": false, "displayOrder": 1 }
  ]
}
```

---

### 6.3 Categorias — `/api/categories`

#### GET `/api/categories`
```json
// Response 200
[
  {
    "id": 1,
    "name": "Eletrônicos",
    "slug": "eletronicos",
    "children": [
      { "id": 3, "name": "Smartphones", "slug": "smartphones", "children": [] }
    ]
  }
]
```

---

### 6.4 Frete — `/api/shipping`

#### GET `/api/shipping/quote?cep=77000000&subtotal=150.00`
```json
// Response 200
{
  "cep": "77000000",
  "city": "Palmas",
  "state": "TO",
  "cost": 35.00,
  "freeShipping": false,
  "estimatedDays": 10
}
```

---

### 6.5 Carrinho — `/api/cart` (requer JWT)

#### GET `/api/cart`
```json
// Response 200
[
  {
    "productId": 1,
    "productName": "Tênis Runner Pro",
    "productImageUrl": "https://...",
    "unitPrice": 249.90,
    "quantity": 2,
    "subtotal": 499.80,
    "expiresAt": "2025-01-01T15:30:00"
  }
]
```

#### POST `/api/cart/items`
```json
// Request
{ "productId": 1, "quantity": 2 }
// Response 200 — CartItemResponse (mesmo shape do item acima)
```

#### DELETE `/api/cart/items/{productId}`
```
Response 204 No Content
```

---

### 6.6 Cupom — `/api/coupons`

#### GET `/api/coupons/validate?code=PROMO10&userId=1&subtotal=200.00`
```json
// Response 200
{
  "code": "PROMO10",
  "type": "PERCENTAGE",
  "discountAmount": 20.00,
  "freeShipping": false
}
```

---

### 6.7 Pedidos — `/api/orders` (requer JWT)

#### POST `/api/orders/checkout`
```json
// Request
{
  "shippingAddressId": 1,
  "paymentMethod": "PIX",
  "couponCode": "PROMO10",
  "installments": null,
  "cardToken": null
}

// Response 201
{
  "id": 42,
  "status": "PENDING",
  "paymentStatus": "AWAITING",
  "subtotal": 499.80,
  "shippingCost": 35.00,
  "discountAmount": 49.98,
  "total": 484.82,
  "trackingCode": null,
  "createdAt": "2025-01-01T14:00:00",
  "items": [...],
  "payment": {
    "id": 1,
    "method": "PIX",
    "status": "PENDING",
    "amount": 484.82,
    "pixKey": "00020126...",
    "boletoUrl": null,
    "boletoBarcode": null,
    "cardLastFour": null,
    "cardBrand": null,
    "installments": 1,
    "expiresAt": "2025-01-01T14:30:00",
    "paidAt": null
  },
  "shippingAddress": {
    "id": 1,
    "label": "Casa",
    "zipCode": "77000000",
    "street": "Rua Exemplo",
    "number": "100",
    "complement": null,
    "neighborhood": "Centro",
    "city": "Palmas",
    "state": "TO",
    "isDefault": true
  }
}
```

#### GET `/api/orders?page=0&size=10`
```json
// Response 200 — PageResponse<OrderResponse>
{
  "content": [{ "id": 42, "status": "PENDING", ... }],
  "page": 0, "size": 10, "totalElements": 3, "totalPages": 1, "last": true
}
```

#### GET `/api/orders/{id}`
```
Response 200 — OrderResponse completo (mesmo shape do checkout)
```

---

### 6.8 Usuário — `/api/user` (requer JWT)

#### GET `/api/user/profile`
```json
{
  "id": 1, "name": "Rafael Silva", "email": "rafael@email.com",
  "phone": "63999999999", "role": "CUSTOMER",
  "mfaEnabled": false, "privacyAcceptedAt": null, "createdAt": "2025-01-01T10:00:00"
}
```

#### PUT `/api/user/profile`
```json
// Request
{ "name": "Rafael S.", "phone": "63988888888" }
// Response 200 — UserProfileResponse
```

#### PATCH `/api/user/profile/password`
```json
// Request
{ "currentPassword": "senha123", "newPassword": "novaSenha456" }
// Response 204
```

#### PATCH `/api/user/profile/privacy`
```
Response 200 — UserProfileResponse com privacyAcceptedAt preenchido
```

#### GET `/api/user/addresses`
```json
// Response 200
[
  {
    "id": 1, "label": "Casa", "zipCode": "77000000",
    "street": "Rua Exemplo", "number": "100", "complement": null,
    "neighborhood": "Centro", "city": "Palmas", "state": "TO", "isDefault": true
  }
]
```

#### POST `/api/user/addresses`
```json
// Request
{
  "label": "Trabalho", "zipCode": "77001000", "street": "Av. Central",
  "number": "500", "complement": "Sala 10", "neighborhood": "Centro",
  "city": "Palmas", "state": "TO", "isDefault": false
}
// Response 201 — AddressResponse
```

#### PUT `/api/user/addresses/{id}` — mesmo body do POST, Response 200
#### DELETE `/api/user/addresses/{id}` — Response 204
#### GET `/api/user/payment-methods` — lista cartões salvos
#### DELETE `/api/user/payment-methods/{id}` — Response 204
#### PATCH `/api/user/payment-methods/{id}/default` — Response 200

---

### 6.9 Admin — `/api/admin` (requer JWT + role ADMIN)

#### GET `/api/admin/dashboard`
```json
{
  "totalOrders": 120,
  "pendingOrders": 15,
  "ordersToday": 8,
  "totalRevenue": 45230.50,
  "revenueToday": 1230.00,
  "activeCartsCount": 22,
  "itemsInCarts": 67,
  "abandonedCartsCount": 5,
  "totalCustomers": 340,
  "newCustomersToday": 3
}
```

#### GET `/api/admin/users?search=rafael&page=0&size=20`
```json
{
  "content": [
    {
      "id": 1, "name": "Rafael Silva", "email": "rafael@email.com",
      "phone": "63999999999", "role": "CUSTOMER", "mfaEnabled": false,
      "privacyAcceptedAt": null, "createdAt": "2025-01-01T10:00:00", "totalOrders": 3
    }
  ],
  "page": 0, "size": 20, "totalElements": 1, "totalPages": 1, "last": true
}
```

#### GET `/api/admin/users/{id}` — AdminUserResponse

#### GET `/api/admin/orders?search=&status=PENDING&page=0&size=20`
```json
{
  "content": [
    {
      "id": 42, "userId": 1, "customerName": "Rafael Silva",
      "customerEmail": "rafael@email.com", "status": "PENDING",
      "paymentStatus": "AWAITING", "total": 484.82,
      "trackingCode": null, "createdAt": "2025-01-01T14:00:00",
      "items": [...], "payment": {...}
    }
  ],
  ...paginação
}
```

#### PATCH `/api/admin/orders/{id}/status`
```json
// Request
{
  "orderStatus": "SHIPPED",
  "paymentStatus": "PAID",
  "trackingCode": "BR123456789"
}
// Response 200 — AdminOrderResponse
```

#### GET `/api/admin/products?search=&page=0&size=20` — PageResponse<ProductDetailResponse>

#### POST `/api/admin/products`
```json
// Request
{
  "name": "Tênis Runner Pro", "categoryId": 2,
  "description": "Descrição...", "price": 299.90,
  "promotionalPrice": 249.90, "sku": "TEN-001",
  "stockQuantity": 50, "isActive": true,
  "imageUrls": ["https://img1.com", "https://img2.com"]
}
// Response 201 — ProductDetailResponse
```

#### PUT `/api/admin/products/{id}` — mesmo body, Response 200
#### PATCH `/api/admin/products/{id}/toggle` — Response 204

#### GET `/api/admin/categories` — List<CategoryResponse> (árvore completa)

#### POST `/api/admin/categories`
```json
// Request
{ "name": "Calçados", "parentId": null }
// Response 201 — CategoryResponse
```

#### PUT `/api/admin/categories/{id}` — mesmo body, Response 200
#### DELETE `/api/admin/categories/{id}` — Response 204

#### GET `/api/admin/coupons?search=&active=true&page=0&size=20`
```json
{
  "content": [
    {
      "id": 1, "code": "PROMO10", "type": "PERCENTAGE",
      "value": 10.00, "minOrderAmount": 100.00,
      "maxUses": 500, "usesCount": 42, "maxUsesPerUser": 1,
      "isActive": true, "validFrom": "2025-01-01T00:00:00",
      "validUntil": "2025-12-31T23:59:59"
    }
  ],
  ...paginação
}
```

#### POST `/api/admin/coupons`
```json
// Request
{
  "code": "FRETE10", "type": "FREE_SHIPPING", "value": 0.01,
  "minOrderAmount": 200.00, "maxUses": 100, "maxUsesPerUser": 1,
  "isActive": true, "validFrom": "2025-01-01T00:00:00", "validUntil": null
}
// Response 201 — AdminCouponResponse
```

#### PUT `/api/admin/coupons/{id}` — mesmo body, Response 200
#### PATCH `/api/admin/coupons/{id}/toggle` — Response 204

---

### 6.10 Tratamento de Erros

Todos os erros seguem este shape:
```json
// Erro genérico (400, 404, 500)
{ "status": 400, "message": "Mensagem de erro clara" }

// Erro de validação (422)
{
  "status": 422,
  "message": "Erro de validação",
  "errors": {
    "email": "E-mail inválido.",
    "password": "Senha deve ter no mínimo 8 caracteres."
  }
}

// 401 Não autenticado
{ "status": 401, "message": "Autenticação necessária." }

// 403 Sem permissão
{ "status": 403, "message": "Acesso negado." }
```

---

## 7. Autenticação e Fluxo de Sessão

```javascript
// Após login/register bem-sucedido, persista no localStorage:
localStorage.setItem('accessToken', data.accessToken);
localStorage.setItem('refreshToken', data.refreshToken);
localStorage.setItem('user', JSON.stringify({
  userId: data.userId,
  name: data.name,
  email: data.email,
  role: data.role
}));

// Logout:
localStorage.clear();
// Redirecionar para /login
```

### Rotas protegidas
- `CUSTOMER`: requer token válido com qualquer role
- `ADMIN`: requer token válido com `role === 'ADMIN'`
- Usar componente `<ProtectedRoute role="ADMIN">` wrappando as rotas admin

---

## 8. Roteamento

```javascript
// src/router/index.jsx
const routes = [
  // Públicas
  { path: '/',                     element: <HomePage /> },
  { path: '/produtos',             element: <ProductListPage /> },
  { path: '/produtos/:slug',       element: <ProductDetailPage /> },
  { path: '/login',                element: <LoginPage /> },
  { path: '/cadastro',             element: <RegisterPage /> },

  // Customer — requer autenticação
  { path: '/checkout',             element: <ProtectedRoute><CheckoutPage /></ProtectedRoute> },
  { path: '/meus-pedidos',         element: <ProtectedRoute><OrdersPage /></ProtectedRoute> },
  { path: '/meus-pedidos/:id',     element: <ProtectedRoute><OrderDetailPage /></ProtectedRoute> },
  { path: '/minha-conta',          element: <ProtectedRoute><ProfilePage /></ProtectedRoute> },

  // Admin — requer role ADMIN
  { path: '/admin',                element: <ProtectedRoute role="ADMIN"><DashboardPage /></ProtectedRoute> },
  { path: '/admin/produtos',       element: <ProtectedRoute role="ADMIN"><AdminProductsPage /></ProtectedRoute> },
  { path: '/admin/produtos/novo',  element: <ProtectedRoute role="ADMIN"><ProductFormPage /></ProtectedRoute> },
  { path: '/admin/produtos/:id',   element: <ProtectedRoute role="ADMIN"><ProductFormPage /></ProtectedRoute> },
  { path: '/admin/pedidos',        element: <ProtectedRoute role="ADMIN"><AdminOrdersPage /></ProtectedRoute> },
  { path: '/admin/pedidos/:id',    element: <ProtectedRoute role="ADMIN"><AdminOrderDetailPage /></ProtectedRoute> },
  { path: '/admin/clientes',       element: <ProtectedRoute role="ADMIN"><UsersPage /></ProtectedRoute> },
  { path: '/admin/clientes/:id',   element: <ProtectedRoute role="ADMIN"><UserDetailPage /></ProtectedRoute> },
  { path: '/admin/categorias',     element: <ProtectedRoute role="ADMIN"><CategoriesPage /></ProtectedRoute> },
  { path: '/admin/cupons',         element: <ProtectedRoute role="ADMIN"><CouponsPage /></ProtectedRoute> },
];
```

---

## 9. Páginas e Componentes Detalhados

### 9.1 HomePage (`/`)
- **Hero section** com banner/carrossel de destaques
- **Campo de CEP no Header** para estimativa rápida de frete (chama `GET /api/shipping/quote`)
- **Seção de Promoções** — carrossel horizontal com produtos de `GET /api/products/on-sale`
- **Seção de Categorias** — cards de navegação rápida por categoria
- **Grid de Produtos em Destaque** — `GET /api/products?sortBy=newest&size=8`

### 9.2 ProductListPage (`/produtos`)
- **Sidebar de filtros** (categorias, faixa de preço, promoções, ordenação)
- **Grid de produtos** paginado com `ProductCard`
- **Barra de busca** com debounce de 400ms
- **Paginação** com `Pagination` component
- Filtros sincronizados com query params da URL

### 9.3 ProductDetailPage (`/produtos/:slug`)
- Galeria de imagens com imagem primária grande + miniaturas
- Nome, preço (com preço riscado se tiver promocional)
- Seletor de quantidade + botão "Adicionar ao Carrinho"
- Campo de CEP para cálculo de frete
- Breadcrumb de categoria

### 9.4 CartDrawer (componente global — Drawer lateral)
- Abre ao clicar no ícone de carrinho no Header
- Lista `CartItem` com quantidade editável e botão de remover
- Subtotal + timer de expiração da reserva (baseado em `expiresAt`)
- Botão "Finalizar Compra" → redireciona para `/checkout`

### 9.5 CheckoutPage (`/checkout`)
**Step 1 — Endereço**
- Lista endereços salvos do usuário (`GET /api/user/addresses`)
- Opção de adicionar novo endereço inline
- Ao selecionar endereço, calcula frete automaticamente

**Step 2 — Pagamento**
- Tabs: PIX | Boleto | Cartão de Crédito
- PIX: mostra QR Code mock após criar pedido
- Boleto: mostra código de barras
- Cartão: campos de número (tokenização — apenas últimos 4 dígitos), nome, validade, CVV

**Step 3 — Revisão e Cupom**
- Resumo do pedido com itens, subtotal, frete e desconto
- Campo de cupom com botão "Aplicar" (chama `GET /api/coupons/validate`)
- Botão "Confirmar Pedido" (chama `POST /api/orders/checkout`)

### 9.6 ProfilePage (`/minha-conta`)
Abas:
- **Perfil** — formulário de nome e telefone + troca de senha
- **Endereços** — CRUD completo de endereços
- **Pedidos** — listagem resumida com link para detalhe
- **Cartões** — listagem de métodos de pagamento salvos

### 9.7 Admin — DashboardPage (`/admin`)
Grid de métricas (cards):
- Total de pedidos / Pedidos hoje
- Receita total / Receita hoje
- Carrinhos ativos / Itens em carrinhos
- Carrinhos abandonados
- Total de clientes / Novos hoje

### 9.8 Admin — ProductsPage (`/admin/produtos`)
- Tabela com colunas: Imagem, Nome, SKU, Preço, Estoque, Categoria, Status, Ações
- Busca por nome
- Botões: Editar, Ativar/Desativar (toggle)
- Botão "Novo Produto" → `/admin/produtos/novo`

### 9.9 Admin — ProductFormPage (`/admin/produtos/novo` e `/admin/produtos/:id`)
- Formulário completo com todos os campos de `AdminProductRequest`
- Upload de URLs de imagens (campo de texto + preview)
- Select de categoria
- Toggle de ativo/inativo

### 9.10 Admin — OrdersPage (`/admin/pedidos`)
- Tabela: ID, Cliente, Total, Status Pedido, Status Pagamento, Data
- Filtros por status e busca textual
- Clique na linha → detalhe do pedido

### 9.11 Admin — OrderDetailPage (`/admin/pedidos/:id`)
- Informações completas do pedido
- Formulário inline para atualizar status (select de `OrderStatus` + `PaymentStatus` + campo tracking)

### 9.12 Admin — UsersPage (`/admin/clientes`)
- DataGrid com: ID, Nome, Email, Telefone, Total Pedidos, Data Cadastro
- Busca por ID, nome ou email

### 9.13 Admin — CategoriesPage (`/admin/categorias`)
- Árvore de categorias com subcategorias indentadas
- Botões inline de editar e remover
- Modal de criação/edição com campo de nome e select de categoria pai

### 9.14 Admin — CouponsPage (`/admin/cupons`)
- Tabela: Código, Tipo, Valor, Usos/Limite, Validade, Status
- Filtro por status (ativo/inativo) e busca por código
- Modal de criação/edição

---

## 10. Context e Estado Global

### AuthContext
```javascript
// Deve expor:
{
  user,           // { userId, name, email, role } | null
  isAuthenticated,
  isAdmin,
  login(data),    // persiste tokens e user
  logout(),       // limpa localStorage e redireciona
  loading         // true enquanto verifica sessão inicial
}
```

### CartContext
```javascript
// Deve expor:
{
  items,          // CartItemResponse[]
  itemCount,      // total de itens
  subtotal,       // soma dos subtotais
  loading,
  fetchCart(),
  addItem(productId, quantity),
  removeItem(productId),
  clearCart()
}
```

---

## 11. Componente ProtectedRoute

```javascript
// components/shared/ProtectedRoute.jsx
// Props: children, role (opcional — 'ADMIN' para rotas admin)
// Comportamento:
// - Se não autenticado → redireciona para /login
// - Se role='ADMIN' e user.role !== 'ADMIN' → redireciona para /
// - Senão → renderiza children
```

---

## 12. Observações Importantes

1. **Nunca armazene dados de cartão** — o backend recebe apenas `cardToken` (string mock)
2. **Refresh automático** — o interceptor do Axios já cuida do 401, não precisa lógica adicional nas pages
3. **Paginação** — todas as listagens usam `PageResponse<T>` com campos `content`, `page`, `size`, `totalElements`, `totalPages`, `last`
4. **CEP** — sempre envie apenas dígitos (8 caracteres) — o backend trata o formato
5. **Enums de status** — use os valores exatos em maiúsculas:
   - `OrderStatus`: PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED, REFUNDED
   - `PaymentStatus`: AWAITING, PENDING, APPROVED, REJECTED, CANCELLED, REFUNDED
   - `PaymentMethod`: PIX, BOLETO, CREDIT_CARD
   - `CouponType`: PERCENTAGE, FIXED_AMOUNT, FREE_SHIPPING
6. **Slugs** — produtos e categorias são buscados por slug, não por ID
7. **Imagens** — o backend armazena URLs, não faz upload de arquivos
8. **CORS** — o backend já está configurado para aceitar `http://localhost:5173`
9. **Admin layout** — use sidebar fixa à esquerda, diferente do layout do cliente com header top
10. **Responsividade** — todas as páginas devem ser responsivas (mobile-first)
