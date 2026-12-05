# Trabalho de Conclusão de Disciplina

## Trabalho – Desafio de Testes de Performance com K6

Implemente um projeto de teste de performance utilizando K6.

## Conceitos obrigatórios

Você deve utilizar no seu teste os conceitos abaixo:

1. Rampup e Rampdown (stages);
2. Think Time (sleep);
3. Checks;
4. Thresholds;
5. Geração dinâmica de dados para cadastros com informações que não podem ser repetidas (exemplo: geração de dados únicos para cadastrar um usuário ou pet);
6. Reaproveitamento de dados de outra request (exemplo: utilização de um token de autenticação gerado em outra request);
7. Variáveis de ambiente;
8. Leitura de massa de dados de teste de arquivo externo através de Shared Array (Data Driven Test);
9. Uso da função setup;
10. Criação de métricas customizadas;
11. Aplicação de carga com modelo fechado (carga baseada em quantidade de usuários virtuais);
12. Aplicação de carga com modelo aberto (carga baseada em um throughput);
13. Modularização de testes.

## README.md

O `README.md` do projeto deve conter uma explicação de onde cada conceito acima foi aplicado no código.

## Atenção!

Se o conceito tiver sido implementado no teste e não houver a explicação dele no `README.md`, você perderá pontos!

## API a ser testada

Você pode criar esse teste em uma API sua ou na API de eCommerce disponibilizada. Ou então, você pode criar esse teste na API de PETs que usamos na aula. Mas, **se fizer na API de PETs, você perde 1 ponto**.

**API de eCommerce:** <https://github.com/tiagotaq/ecommerce_performance_lab_api>

## Bônus

Se usar a API de eCommerce disponibilizada, essa API tem alguns endpoints com uma lentidão e erros acima do esperado. **Se encontrar pelo menos 2 deles, você ganha 1 ponto.**

## SLO (valores esperados)

- Latência de até **400 ms**.

## Observações

É necessário que o professor consiga rodar o teste. Se usar uma API própria, no repositório deve constar o código da API e uma pasta chamada `test` com uma subpasta chamada `k6` contendo toda a estrutura dos testes de carga.

## Data e hora de entrega

Até o dia **13 de dezembro de 2026 às 23:59:59**.
