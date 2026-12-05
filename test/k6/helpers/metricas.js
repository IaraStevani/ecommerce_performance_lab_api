import { Trend, Counter, Rate, Gauge } from 'k6/metrics';

// Métricas customizadas (além das métricas nativas do k6)
export const jornadaCompraDuracao = new Trend('jornada_compra_duracao', true); // tempo total da jornada de compra
export const checkoutDuracao = new Trend('checkout_duracao', true);            // tempo do POST /orders
export const usuariosCadastrados = new Counter('usuarios_cadastrados');        // quantidade de cadastros com sucesso
export const pedidosCriados = new Counter('pedidos_criados');                  // quantidade de pedidos com sucesso
export const errosServidor = new Rate('erros_servidor');                       // taxa de respostas 5xx
export const valorUltimoPedido = new Gauge('valor_ultimo_pedido');             // valor (R$) do último pedido criado

export function registrarErroServidor(res) {
  errosServidor.add(res.status >= 500);
}
