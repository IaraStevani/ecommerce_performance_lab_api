import { check, fail } from 'k6';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '../config/configuracao.js';
import { realizarLogin } from './requests/auth.js';
import { verificarStatus, cadastrarCategoria, cadastrarProduto } from './requests/products.js';

// Chamada pela função setup() dos testes: executa UMA única vez antes da carga.
// 1) confirma que a API está no ar;
// 2) faz login com o administrador e obtém o token;
// 3) usa o token do admin para cadastrar uma categoria e um produto com estoque alto,
//    que serão comprados por todos os VUs (evita esgotar o estoque dos produtos do seed).
// O objeto retornado é repassado para a função default de cada VU (parâmetro "data").
export function prepararMassaDeTeste() {
  const resStatus = verificarStatus();
  if (!check(resStatus, { 'setup - API disponível (200)': (r) => r.status === 200 })) {
    fail(`API indisponível: status ${resStatus.status}`);
  }

  const resLogin = realizarLogin(ADMIN_EMAIL, ADMIN_PASSWORD);
  check(resLogin, {
    'setup - login admin status 200': (r) => r.status === 200,
    'setup - login admin retornou token': (r) => !!r.json('token'),
  });
  const tokenAdmin = resLogin.json('token');

  const resCategoria = cadastrarCategoria(`Categoria k6 ${Date.now()}`, tokenAdmin);
  check(resCategoria, { 'setup - categoria criada (201)': (r) => r.status === 201 });

  const resProduto = cadastrarProduto(
    {
      name: `Produto k6 ${Date.now()}`,
      description: 'Produto criado no setup do teste de performance',
      categoryId: resCategoria.json('id'), // reaproveita o id da categoria criada na request anterior
      price: 199.9,
      stock: 1000000,
    },
    tokenAdmin
  );
  check(resProduto, { 'setup - produto criado (201)': (r) => r.status === 201 });

  return {
    produtoId: resProduto.json('id'),
    precoProduto: resProduto.json('price'),
  };
}
