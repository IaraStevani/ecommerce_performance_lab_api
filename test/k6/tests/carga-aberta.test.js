// Modelo ABERTO: a carga é definida por uma taxa de chegada (throughput) de iterações.
// Novas iterações são iniciadas no ritmo programado, independentemente de a API
// estar respondendo rápido ou devagar (o k6 aloca mais VUs se necessário).
import { thresholds } from '../config/thresholds.js';
import { prepararMassaDeTeste } from '../helpers/preparacao.js';
import { jornadaCompra } from '../helpers/jornadaCompra.js';

export const options = {
  scenarios: {
    carga_aberta: {
      executor: 'ramping-arrival-rate',
      startRate: 1,
      timeUnit: '1s', // taxa = iterações (jornadas de compra) por segundo
      preAllocatedVUs: 150,
      maxVUs: 300,
      stages: [
        { duration: '30s', target: 5 },  // ramp-up: 1 -> 5 jornadas/s
        { duration: '30s', target: 15 }, // ramp-up: 5 -> 15 jornadas/s
        { duration: '1m', target: 15 },  // carga constante: 15 jornadas/s
        { duration: '30s', target: 0 },  // ramp-down: 15 -> 0 jornadas/s
      ],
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
