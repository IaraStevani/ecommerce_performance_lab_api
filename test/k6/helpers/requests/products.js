import http from 'k6/http';
import { BASE_URL, headersJson } from '../../config/configuracao.js';

export function verificarStatus() {
  return http.get(`${BASE_URL}/status`, { tags: { name: 'GET /status' } });
}

export function listarProdutos(categoria, limite = 10) {
  return http.get(`${BASE_URL}/products?category=${encodeURIComponent(categoria)}&page=1&limit=${limite}`, {
    tags: { name: 'GET /products' },
  });
}

export function buscarProdutos(termo, categoria, limite = 10) {
  return http.get(
    `${BASE_URL}/search/products?q=${encodeURIComponent(termo)}&category=${encodeURIComponent(categoria)}&limit=${limite}`,
    { tags: { name: 'GET /search/products' } }
  );
}

export function cadastrarCategoria(nome, token) {
  return http.post(`${BASE_URL}/categories`, JSON.stringify({ name: nome }), {
    headers: headersJson(token),
    tags: { name: 'POST /categories' },
  });
}

export function cadastrarProduto(produto, token) {
  return http.post(`${BASE_URL}/products`, JSON.stringify(produto), {
    headers: headersJson(token),
    tags: { name: 'POST /products' },
  });
}
