import http from 'k6/http';
import { BASE_URL, headersJson } from '../../config/configuracao.js';

export function adicionarItemCarrinho(productId, quantidade, token) {
  return http.post(`${BASE_URL}/cart/items`, JSON.stringify({ productId, quantity: quantidade }), {
    headers: headersJson(token),
    tags: { name: 'POST /cart/items' },
  });
}
