import { check, sleep } from 'k6';
import { THINK_TIME } from '../config/configuracao.js';
import { gerarUsuarioUnico, sortearProduto } from './dados.js';
import { registrarUsuario, realizarLogin } from './requests/auth.js';
import { listarProdutos, buscarProdutos } from './requests/products.js';
import { adicionarItemCarrinho } from './requests/cart.js';
import { criarPedido, listarPedidos, consultarPedido } from './requests/orders.js';
import {
  jornadaCompraDuracao,
  checkoutDuracao,
  usuariosCadastrados,
  pedidosCriados,
  valorUltimoPedido,
  registrarErroServidor,
} from './metricas.js';

// Jornada de compra de um cliente, reaproveitada pelos testes de modelo fechado e aberto.
// "data" é o objeto retornado pela função setup().
export function jornadaCompra(data) {
  const inicio = Date.now();

  // 1) Cadastro com dados únicos
  const usuario = gerarUsuarioUnico();
  const resRegistro = registrarUsuario(usuario);
  registrarErroServidor(resRegistro);
  const cadastrou = check(resRegistro, {
    'register - status 201': (r) => r.status === 201,
    'register - e-mail retornado é o enviado': (r) => r.json('user.email') === usuario.email,
  });
  if (cadastrou) usuariosCadastrados.add(1);
  sleep(THINK_TIME); // think time: usuário "pensando" entre as ações

  // 2) Login com o usuário recém-cadastrado (reaproveita e-mail/senha gerados)
  const resLogin = realizarLogin(usuario.email, usuario.password);
  registrarErroServidor(resLogin);
  check(resLogin, {
    'login - status 200': (r) => r.status === 200,
    'login - token retornado': (r) => !!r.json('token'),
  });
  const token = resLogin.json('token'); // token reaproveitado nas próximas requests
  if (!token) return;
  sleep(THINK_TIME);

  // 3) Navegação no catálogo com dados vindos do arquivo externo (SharedArray)
  const produto = sortearProduto();
  const resLista = listarProdutos(produto.categoria);
  registrarErroServidor(resLista);
  check(resLista, {
    'products - status 200': (r) => r.status === 200,
    'products - retornou itens': (r) => r.status === 200 && r.json('items').length > 0,
  });
  sleep(THINK_TIME);

  const resBusca = buscarProdutos(produto.termo, produto.categoria);
  registrarErroServidor(resBusca);
  check(resBusca, {
    'search - status 200': (r) => r.status === 200,
    'search - encontrou produtos': (r) => r.status === 200 && r.json('total') > 0,
  });
  sleep(THINK_TIME);

  // 4) Carrinho (usa o token do login e o produto criado no setup)
  const resCarrinho = adicionarItemCarrinho(data.produtoId, 1, token);
  registrarErroServidor(resCarrinho);
  check(resCarrinho, { 'cart - status 201': (r) => r.status === 201 });
  sleep(THINK_TIME);

  // 5) Checkout
  const resPedido = criarPedido(token);
  registrarErroServidor(resPedido);
  checkoutDuracao.add(resPedido.timings.duration);
  const pedidoOk = check(resPedido, {
    'orders - status 201': (r) => r.status === 201,
    'orders - total do pedido correto': (r) => r.status === 201 && r.json('total') === data.precoProduto,
  });
  if (pedidoOk) {
    pedidosCriados.add(1);
    valorUltimoPedido.add(resPedido.json('total'));
  }
  sleep(THINK_TIME);

  // 6) Consulta dos pedidos (reaproveita o id do pedido criado na request anterior)
  const resMeusPedidos = listarPedidos(token);
  registrarErroServidor(resMeusPedidos);
  check(resMeusPedidos, { 'orders list - status 200': (r) => r.status === 200 });

  if (pedidoOk) {
    const pedidoId = resPedido.json('id');
    const resConsulta = consultarPedido(pedidoId, token);
    registrarErroServidor(resConsulta);
    check(resConsulta, {
      'order by id - status 200': (r) => r.status === 200,
      'order by id - id é o do pedido criado': (r) => r.json('id') === pedidoId,
    });
  }

  jornadaCompraDuracao.add(Date.now() - inicio - THINK_TIME * 6 * 1000); // tempo da jornada sem o think time
  sleep(THINK_TIME);
}
