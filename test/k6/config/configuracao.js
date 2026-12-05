// Variáveis de ambiente: permitem trocar a URL da API e as credenciais sem alterar o código.
// Exemplo: k6 run -e BASE_URL=http://localhost:4000 -e THINK_TIME=2 test/k6/tests/carga-fechada.test.js
export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
export const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'admin@ecommerce.local';
export const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || '123456';
export const SENHA_PADRAO = __ENV.SENHA_PADRAO || '123456';
export const THINK_TIME = Number(__ENV.THINK_TIME || 1);

export function headersJson(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}
