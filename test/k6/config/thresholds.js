// Thresholds: critérios de aprovação do teste.
// SLO da disciplina: latência de até 400 ms.
// Cada endpoint tem seu próprio threshold (via tag "name") para identificar
// exatamente quais endpoints violam o SLO ou apresentam erros acima do esperado.
const SLO_LATENCIA = 'p(95)<400';
const TAXA_ERRO_MAXIMA = 'rate<0.01';

const endpoints = [
  'POST /auth/register',
  'POST /auth/login',
  'GET /products',
  'GET /search/products',
  'POST /cart/items',
  'POST /orders',
  'GET /orders',
  'GET /orders/:id',
];

export const thresholds = {
  // Métricas nativas do k6 (visão geral)
  http_req_duration: [SLO_LATENCIA],
  http_req_failed: [TAXA_ERRO_MAXIMA],
  checks: ['rate>0.95'],

  // Métricas customizadas
  jornada_compra_duracao: ['p(95)<4000'],
  checkout_duracao: [SLO_LATENCIA],
  erros_servidor: ['rate<0.01'],
};

for (const endpoint of endpoints) {
  thresholds[`http_req_duration{name:${endpoint}}`] = [SLO_LATENCIA];
  thresholds[`http_req_failed{name:${endpoint}}`] = [TAXA_ERRO_MAXIMA];
}
