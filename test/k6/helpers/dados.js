import exec from 'k6/execution';
import { SharedArray } from 'k6/data';
import { SENHA_PADRAO } from '../config/configuracao.js';

// Data Driven Test: a massa de dados é lida uma única vez do arquivo externo
// e compartilhada (somente leitura) entre todos os VUs através do SharedArray.
const produtos = new SharedArray('produtos', function () {
  return JSON.parse(open('../fixtures/produtos.json'));
});

export function sortearProduto() {
  return produtos[Math.floor(Math.random() * produtos.length)];
}

// Geração dinâmica de dados únicos: o e-mail não pode se repetir
// (a API responde 409 "E-mail já cadastrado"). A combinação de
// ID do VU + iteração do VU + timestamp garante que nunca haverá repetição,
// nem entre VUs, nem entre iterações, nem entre execuções diferentes do teste.
export function gerarUsuarioUnico() {
  const sufixo = `${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}`;
  return {
    name: `Usuario k6 ${sufixo}`,
    email: `usuario_${sufixo}@k6teste.com`,
    password: SENHA_PADRAO,
  };
}
