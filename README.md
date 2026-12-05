# E-commerce Performance Lab API

API REST local para aulas de testes de performance com k6 e JMeter. A aplicação usa Node.js, Express e armazenamento exclusivamente em memória; não depende de banco de dados nem de serviços externos. Os dados iniciais são criados novamente a cada inicialização.

## Requisitos e instalação

- Node.js 18 ou superior e npm.

Na pasta do projeto:

```bash
npm install
npm start
```

O serviço inicia em `http://localhost:3000`. Para desenvolvimento com reinício automático: `npm run dev`.

## Usuário de demonstração e autenticação

Credenciais: `admin@ecommerce.local` / `123456`.

```bash
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"admin@ecommerce.local","password":"123456"}'
```

A resposta inclui `token` e `user`. Envie o token nas rotas protegidas usando `Authorization: Bearer <token>`. Também é possível criar uma conta com `POST /auth/register`.

## Endpoints

| Método | Rota | Acesso |
|---|---|---|
| GET | `/status` | Público |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | JWT |
| GET, POST | `/categories` | POST exige JWT |
| GET | `/categories/:id` | Público |
| GET, POST | `/products` | POST exige JWT |
| GET, PATCH, DELETE | `/products/:id` | PATCH/DELETE exigem JWT |
| GET | `/products/:id/stock` | Público |
| GET | `/search/products` | Público |
| GET, DELETE | `/cart` | JWT |
| POST | `/cart/items` | JWT |
| PATCH, DELETE | `/cart/items/:productId` | JWT |
| GET, POST | `/orders` | JWT |
| GET | `/orders/:id` | JWT |
| PATCH | `/orders/:id/status` | JWT |
| GET, PATCH | `/users/me` | JWT |

As listas de produtos aceitam `category`, `minPrice`, `maxPrice`, `search`, `page` e `limit`. A busca aceita `q`, `category`, `minPrice`, `maxPrice`, `page` e `limit`. `GET /orders` aceita filtro `status`.

## Exemplos

```bash
curl 'http://localhost:3000/products?category=Computers&minPrice=500&maxPrice=5000&page=1&limit=10'
curl 'http://localhost:3000/search/products?q=notebook&category=Computers&minPrice=1000&maxPrice=5000'
curl http://localhost:3000/status
curl http://localhost:3000/cart -H 'Authorization: Bearer SEU_TOKEN'
curl -X POST http://localhost:3000/cart/items -H 'Authorization: Bearer SEU_TOKEN' -H 'Content-Type: application/json' -d '{"productId":10,"quantity":2}'
curl -X POST http://localhost:3000/orders -H 'Authorization: Bearer SEU_TOKEN'
```

Exemplo de resposta paginada: `{"items":[{"id":1,"name":"Notebook Pro 15 1","categoryId":1,"price":49.9,"stock":20,"createdAt":"..."}],"page":1,"limit":10,"total":100,"totalPages":10}`. Um pedido contém `id`, `userId`, `items`, `total`, `status` e `createdAt`.

## Swagger / OpenAPI

Abra [http://localhost:3000/api-docs](http://localhost:3000/api-docs). A especificação JSON fica em `/api-docs/openapi.json`. No Swagger UI, use **Authorize** e informe o JWT para explorar rotas protegidas.

## Testes automatizados

```bash
npm test
```

Os testes usam Jest e Supertest e executam localmente sem serviços externos.

---

# Trabalho de Conclusão – Testes de Performance com K6

Os testes de carga ficam em [`test/k6`](test/k6) e exercitam a **jornada de compra** de um cliente na própria API desta pasta:

`cadastro (dados únicos) → login → listar produtos → buscar produtos → adicionar ao carrinho → criar pedido → listar pedidos → consultar o pedido criado`

## Estrutura

```
test/k6/
├── config/
│   ├── configuracao.js       # variáveis de ambiente (BASE_URL, credenciais, THINK_TIME)
│   └── thresholds.js         # thresholds gerais e por endpoint (SLO de 400 ms)
├── fixtures/
│   └── produtos.json         # massa de dados externa (termos de busca + categorias)
├── helpers/
│   ├── requests/             # uma função por endpoint da API
│   │   ├── auth.js           # POST /auth/register, POST /auth/login
│   │   ├── products.js       # GET /status, GET /products, GET /search/products, POST /categories, POST /products
│   │   ├── cart.js           # POST /cart/items
│   │   └── orders.js         # POST /orders, GET /orders, GET /orders/:id
│   ├── dados.js              # SharedArray + geração de usuário único
│   ├── metricas.js           # métricas customizadas
│   ├── preparacao.js         # lógica executada pela função setup()
│   └── jornadaCompra.js      # fluxo do usuário (checks + think time)
├── reports/                  # relatórios HTML gerados pelo web dashboard do k6
└── tests/
    ├── carga-fechada.test.js # modelo fechado (ramping-vus)
    └── carga-aberta.test.js  # modelo aberto (ramping-arrival-rate)
```

## Como executar

Pré-requisitos: Node.js 18+ e [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) instalados. Não é necessária nenhuma extensão do k6.

1. Em um terminal, suba a API:

   ```bash
   npm install
   npm start
   ```

2. Em outro terminal, na raiz do projeto, rode os testes:

   ```bash
   # Modelo fechado (quantidade de VUs)
   k6 run test/k6/tests/carga-fechada.test.js

   # Modelo aberto (taxa de chegada / throughput)
   k6 run test/k6/tests/carga-aberta.test.js
   ```

   Variáveis de ambiente opcionais: `-e BASE_URL=http://localhost:3000 -e ADMIN_EMAIL=admin@ecommerce.local -e ADMIN_PASSWORD=123456 -e SENHA_PADRAO=123456 -e THINK_TIME=1`

3. Para gerar o relatório HTML (web dashboard do k6):

   ```bash
   # Git Bash
   K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=test/k6/reports/relatorio-carga-fechada.html k6 run test/k6/tests/carga-fechada.test.js
   ```

   ```powershell
   # PowerShell
   $env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_EXPORT="test/k6/reports/relatorio-carga-aberta.html"; k6 run test/k6/tests/carga-aberta.test.js
   ```

> Reinicie a API (`npm start`) antes de cada execução para partir sempre do mesmo estado: os dados ficam em memória.

## Onde cada conceito foi aplicado

| # | Conceito | Onde | Explicação |
|---|---|---|---|
| 1 | **Ramp-up e ramp-down (stages)** | `test/k6/tests/carga-fechada.test.js` (linhas 13-17) e `test/k6/tests/carga-aberta.test.js` (linhas 16-21) | No modelo fechado os VUs sobem de 0 a 10 em 30s, ficam 1 min em 10 e descem a 0 em 30s. No modelo aberto a taxa sobe de 1 a 5 e de 5 a 15 jornadas/s, fica 1 min em 15/s e desce a 0. |
| 2 | **Think time (sleep)** | `test/k6/helpers/jornadaCompra.js` (linhas 31, 42, 52, 60, 66, 80 e 98) | `sleep(THINK_TIME)` entre cada ação simula o tempo que o usuário real leva para ler a tela e decidir a próxima ação. O valor vem da variável de ambiente `THINK_TIME` (padrão 1s). |
| 3 | **Checks** | `test/k6/helpers/jornadaCompra.js` (linhas 26, 36, 48, 56, 65, 72, 85 e 91) e `test/k6/helpers/preparacao.js` (linhas 14, 19, 26 e 38) | Validam status HTTP (200/201), token retornado no login, se a listagem e a busca retornaram produtos, se o total do pedido é o preço do produto e se o pedido consultado é o mesmo que foi criado. |
| 4 | **Thresholds** | `test/k6/config/thresholds.js` (linhas 5-34), usados em `options.thresholds` dos dois testes | SLO de latência `p(95)<400` ms e taxa de erro `<1%`, aplicados no geral **e por endpoint** (tag `name`), além de thresholds para `checks` e para as métricas customizadas. |
| 5 | **Geração dinâmica de dados únicos** | `test/k6/helpers/dados.js` (linhas 19-26), usado em `jornadaCompra.js` (linha 23) | O e-mail do cadastro não pode repetir (a API responde **409 – E-mail já cadastrado**). O sufixo `idInTest do VU + iteração do VU + Date.now()` garante um e-mail diferente para cada VU, iteração e execução. O check `register - status 201` comprova que não houve repetição. |
| 6 | **Reaproveitamento de dados de outra request** | `test/k6/helpers/jornadaCompra.js` (linhas 34, 40, 63, 88-93) e `test/k6/helpers/preparacao.js` (linhas 23 e 32) | O e-mail/senha gerados no cadastro são usados no login; o **token** do login é enviado no carrinho e nos pedidos; o **id do pedido** criado é usado no `GET /orders/:id`. No setup, o token do admin cria a categoria e o **id da categoria** é usado para criar o produto. |
| 7 | **Variáveis de ambiente** | `test/k6/config/configuracao.js` (linhas 3-7) | `__ENV.BASE_URL`, `__ENV.ADMIN_EMAIL`, `__ENV.ADMIN_PASSWORD`, `__ENV.SENHA_PADRAO` e `__ENV.THINK_TIME`, com valores padrão. Podem ser alteradas com `-e NOME=valor` sem mexer no código. |
| 8 | **Data Driven Test com SharedArray** | `test/k6/helpers/dados.js` (linhas 7-13) e `test/k6/fixtures/produtos.json`; uso em `jornadaCompra.js` (linhas 45, 46 e 54) | O arquivo externo `produtos.json` é lido uma única vez e compartilhado entre os VUs. A cada iteração é sorteado um par `termo` + `categoria`, usado na listagem por categoria e na busca de produtos. |
| 9 | **Função setup** | `test/k6/tests/carga-fechada.test.js` (linha 24), `test/k6/tests/carga-aberta.test.js` (linha 27) e a lógica em `test/k6/helpers/preparacao.js` | Executa uma única vez antes da carga: verifica se a API está no ar, faz login com o admin e cadastra uma categoria e um produto com estoque alto. O `id` e o preço do produto são retornados e chegam a todos os VUs pelo parâmetro `data`. |
| 10 | **Métricas customizadas** | `test/k6/helpers/metricas.js` (linhas 4-9); alimentadas em `jornadaCompra.js` | `Trend` **jornada_compra_duracao** (jornada sem o think time) e **checkout_duracao** (POST /orders); `Counter` **usuarios_cadastrados** e **pedidos_criados**; `Rate` **erros_servidor** (respostas 5xx); `Gauge` **valor_ultimo_pedido**. |
| 11 | **Modelo fechado (VUs)** | `test/k6/tests/carga-fechada.test.js` (linhas 10-19) | Executor `ramping-vus`: a carga é definida pela quantidade de usuários virtuais. Cada VU só inicia uma nova jornada quando termina a anterior; se a API ficar lenta, a taxa de requisições cai. |
| 12 | **Modelo aberto (throughput)** | `test/k6/tests/carga-aberta.test.js` (linhas 10-22) | Executor `ramping-arrival-rate`: a carga é definida pela taxa de jornadas iniciadas por segundo, independentemente do tempo de resposta. O k6 aloca VUs (até 300) para manter o ritmo. |
| 13 | **Modularização** | Toda a pasta `test/k6` | Cada endpoint tem sua função em `helpers/requests`; configuração, thresholds, massa de dados, métricas, setup e jornada ficam em módulos separados. Os dois testes só importam `thresholds`, `prepararMassaDeTeste` e `jornadaCompra`, sem repetir código. |

## Bônus – endpoints com lentidão e erros acima do esperado

Cada request tem a tag `name` e thresholds próprios, o que permite ver no resultado exatamente qual endpoint viola o SLO. Resultado das execuções de 05/12/2026 (relatórios em `test/k6/reports`):

| Endpoint | Problema | Modelo fechado (10 VUs, ~8 req/s) | Modelo aberto (até 15 jornadas/s, ~64 req/s) |
|---|---|---|---|
| `POST /orders` | **Erros 503** ("Falha temporária ao processar a solicitação") | **34,10%** de falhas | **88,36%** de falhas |
| `GET /orders` | **Erros 503** que aumentam com a carga | 0% | **42,67%** de falhas |
| `GET /search/products` | **Lentidão abrupta** | p(95) = 66 ms | p(95) = **2,03 s** (mediana 2 s) |
| `GET /products` | **Lentidão que cresce gradualmente** | p(95) = 66 ms | p(95) = **2,52 s** (mediana 810 ms) |

Os demais endpoints (`/auth/register`, `/auth/login`, `/cart/items`, `/orders/:id`) ficaram abaixo de 50 ms e sem erros nas duas execuções.

**Conclusão:**
- `POST /orders` é o endpoint mais crítico: falha mesmo com carga baixa (cerca de 8 req/s) e, com carga maior, quase 9 em cada 10 pedidos não são criados.
- `GET /orders` passa a falhar quando a carga aumenta.
- `GET /search/products` e `GET /products` atendem o SLO de 400 ms com pouca carga, mas passam de 2 segundos com carga maior, cerca de 5 vezes acima do SLO.

Por isso o k6 termina indicando que os thresholds foram ultrapassados: esse é o resultado esperado e é a evidência dos problemas encontrados.
