import http from 'k6/http';
import { BASE_URL, headersJson } from '../../config/configuracao.js';

export function criarPedido(token) {
  return http.post(`${BASE_URL}/orders`, null, {
    headers: headersJson(token),
    tags: { name: 'POST /orders' },
  });
}

export function listarPedidos(token) {
  return http.get(`${BASE_URL}/orders`, {
    headers: headersJson(token),
    tags: { name: 'GET /orders' },
  });
}

export function consultarPedido(pedidoId, token) {
  return http.get(`${BASE_URL}/orders/${pedidoId}`, {
    headers: headersJson(token),
    tags: { name: 'GET /orders/:id' },
  });
}
