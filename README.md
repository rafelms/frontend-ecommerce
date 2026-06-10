# 🛍️ E-Commerce Platform Frontend (SoftBuy)

Este repositório contém o frontend completo da plataforma de e-commerce, projetada com duas áreas distintas para atender tanto aos clientes finais quanto à administração do sistema. O projeto segue rigorosamente as diretrizes descritas no documento de especificação original (SDD).

---

## 📖 Visão Geral

A plataforma é dividida em dois grandes módulos funcionais:
- **Área do Cliente (B2C):** Catálogo de produtos, busca com filtros dinâmicos, carrinho de compras via Drawer, checkout de múltiplas etapas, além de painel do usuário para gerenciamento de pedidos e endereços.
- **Área do Admin (Backoffice):** Dashboard com métricas de negócios, gestão completa (CRUD) de produtos, pedidos, clientes, categorias e cupons.

---

## 🚀 Stack Tecnológica

O projeto foi construído utilizando as seguintes tecnologias:

- **Framework:** React 18+ (com Vite)
- **Linguagem:** JavaScript
- **Estilização:** Tailwind CSS + shadcn/ui
- **HTTP Client:** Axios (com interceptors para JWT)
- **Roteamento:** React Router DOM v6/v7
- **Estado Global:** Zustand (Autenticação e Carrinho) + Context API (Dark Mode)
- **Formulários:** React Hook Form + Zod
- **Ícones:** Lucide React
- **Toasts/Notificações:** Sonner

---

## 🎨 Identidade Visual e UI/UX

O design segue uma abordagem **Soft/Minimalista**, focada na clareza e facilidade de uso:
- **Paleta:** Tons pastéis com transparência (ex: fundo `slate-50`, cards brancos translúcidos).
- **Glassmorphism:** Uso intensivo de `backdrop-blur` (`bg-white/80` no modo claro, `bg-slate-950/80` no modo escuro).
- **Tipografia:** Moderna e legível (ex: Poppins/Geist).
- **Dark Mode Premium:** Suporte total e nativo ao modo escuro, mantendo as diretrizes de design, mas adaptado para baixo cansaço visual.
- **Empty States e Skeletons:** Telas vazias recebem ilustrações vetoriais informativas e carregamentos ocorrem de forma fluida utilizando placeholders com animação de `pulse`.

---

## 📁 Estrutura do Projeto

```text
src/
├── api/             # Configuração do Axios e divisões lógicas de endpoints
├── components/      # Componentes UI reutilizáveis (shadcn, layout, product, cart, shared)
├── context/         # Contextos da aplicação (ThemeContext para Dark Mode)
├── hooks/           # Custom hooks e Stores do Zustand (useAuth, useCart)
├── pages/           # Telas separadas em: public, customer e admin
└── router/          # Configurações do React Router (rotas públicas e protegidas)
```

---

## ⚙️ Instalação e Execução

### Pré-requisitos
- **Node.js** instalado.
- **Backend:** É esperado que a API backend do E-Commerce esteja rodando em `http://localhost:8080`.

### Passos

1. Clone o repositório:
   ```bash
   git clone <url-do-repositorio>
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Execute o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
4. A aplicação estará disponível em `http://localhost:5173`.

---

## 🔒 Autenticação e Segurança

- **Fluxo via JWT:** O sistema utiliza `accessToken` e `refreshToken` armazenados no `localStorage`.
- **Interceptors (Axios):** O token JWT é injetado automaticamente em todas as chamadas necessárias. Em caso de erro `401 (Unauthorized)`, o aplicativo tenta realizar o refresh automático do token e, caso falhe, redireciona para o login.
- **Rotas Protegidas (`ProtectedRoute`):** 
  - Área `CUSTOMER`: Requer um token válido (usuário logado).
  - Área `ADMIN`: Requer um token válido e a regra/role `ADMIN`.

---

## 📡 Integrações e APIs (Contratos Principais)

A aplicação consome a API REST padronizada (porta 8080). Alguns dos principais fluxos incluem:

- **Autenticação:** `/api/auth/login`, `/api/auth/register`, `/api/auth/refresh`
- **Catálogo:** `/api/products` (com busca, paginação e filtros de preço/categoria)
- **Frete:** `/api/shipping/quote` (cálculo em tempo real baseado em CEP)
- **Pedidos:** `/api/orders/checkout` e acompanhamento do cliente em `/api/orders`
- **Painel Administrativo:** Dashboards e CRUDS hospedados nos endpoints `/api/admin/*`

*Obs: A paginação segue o padrão `PageResponse`, com controle total de `page`, `size`, `totalElements` e flag `last`.*

---

## 💡 Observações Importantes

1. **Dados Sensíveis:** A interface **nunca armazena os dados do cartão de crédito**. As integrações de pagamento utilizam um processo de tokenização simulada (`cardToken`).
2. **Consultas a Categoria e Produtos:** Ocorrem sempre utilizando `slugs` nas rotas do cliente (SEO-friendly).
3. **Gerenciamento de Imagens:** O backend é responsável pelo armazenamento, o frontend apenas exibe as imagens com base nas URLs recebidas.
4. **Tratamento de Erros:** Todas as respostas 4xx e 5xx da API acionam feedbacks visuais (toasts) automaticamente. Erros de formulário (422) são processados e exibidos campo a campo graças à integração Zod + React Hook Form.

---
*Desenvolvido de acordo com a Especificação de Design e Sistema (SDD).*
