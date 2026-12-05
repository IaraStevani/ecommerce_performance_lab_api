import http from 'k6/http';
import { BASE_URL, headersJson } from '../../config/configuracao.js';

export function registrarUsuario(usuario) {
  return http.post(`${BASE_URL}/auth/register`, JSON.stringify(usuario), {
    headers: headersJson(),
    tags: { name: 'POST /auth/register' },
  });
}

export function realizarLogin(email, senha) {
  return http.post(`${BASE_URL}/auth/login`, JSON.stringify({ email, password: senha }), {
    headers: headersJson(),
    tags: { name: 'POST /auth/login' },
  });
}
