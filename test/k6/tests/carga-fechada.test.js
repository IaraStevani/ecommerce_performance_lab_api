// Modelo FECHADO: a carga é definida pela quantidade de usuários virtuais (VUs).
// Cada VU só inicia uma nova iteração quando termina a anterior; se a API ficar lenta,
// a taxa de requisições cai automaticamente.
import { thresholds } from '../config/thresholds.js';
import { prepararMassaDeTeste } from '../helpers/preparacao.js';
import { jornadaCompra } from '../helpers/jornadaCompra.js';

export const options = {
  scenarios: {
    carga_fechada: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 10 }, // ramp-up: 0 -> 10 VUs
        { duration: '1m', target: 10 },  // carga constante: 10 VUs
        { duration: '30s', target: 0 },  // ramp-down: 10 -> 0 VUs
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds,
};

export function setup() {
  return prepararMassaDeTeste();
}

export default function (data) {
  jornadaCompra(data);
}
