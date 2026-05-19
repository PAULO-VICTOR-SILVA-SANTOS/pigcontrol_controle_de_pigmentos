**Controle inteligente de estoque e custo de pigmentos para oficinas de pintura e mistura de cores.**
## Descrição do projeto 
Aplicação web que centraliza cadastro de pigmentos (várias embalagens e preços), calcula **custo por ml** automaticamente e registra **ajustes por veículo** — mostrando quanto cada serviço consome em materiais, em tempo real. Pensada para reduzir erro manual em planilhas e dar visibilidade financeira simples para quem trabalha no balcão ou na cabine.
**Em uma frase:** o PigControl é um **painel web** para **cadastrar pigmentos**, **acompanhar embalagens/preços/estoque** e **lançar ajustes de pintura por veículo**, calculando automaticamente **quanto custou em materiais** cada serviço com base no **mililitro (ml)** usado de cada cor.
**Problema que resolve:** na pintura automotiva e na mistura de tintas, o custo real não é só “o preço do frasco” — depende do **tamanho da embalagem**, do **preço de venda por embalagem** e de **quantos ml** foram gastos naquele carro. Planilhas soltas geram erro e pouca visão rápida no dia a dia.
**O que você consegue fazer neste app:**
1. **Cadastrar pigmentos** com código, nome e cor de referência.
2. **Registrar várias embalagens por pigmento** (ex.: 240 ml, 450 ml, 900 ml, galão), com **preço** e **quantidade em estoque**.
3. Ver o sistema calcular o **melhor custo por ml** possível a partir das embalagens cadastradas (regra de negócio no front-end).
4. **Registrar ajustes** (serviços): veículo, cor, colorista, data, placa e **lista de pigmentos + ml usados**.
5. Ver **custo total do ajuste** e **participação de cada pigmento** no custo (percentuais e valores em **Real, formato Brasil**).
6. Os dados ficam **salvos no navegador** (`localStorage`), então o projeto roda **sem precisar de servidor ou banco** para demonstração — ideal para portfólio.
**Para quem é:** coloristas, oficinas de pintura, misturadores de tinta ou qualquer cenário onde é preciso **controlar gasto de pigmento por trabalho** de forma simples e visual.
**Controle inteligente de estoque e custo de pigmentos para oficinas de pintura e mistura de cores** — interface pensada para uso no dia a dia (desktop e telas menores), com foco em clareza e totais imediatos.
---
## Por que este projeto existe (contexto técnico)
Em pintura automotiva e mistura de tintas, o custo real do serviço depende de **quanto de cada pigmento** foi usado e de **qual embalagem/tabela de preço** está vigente. O PigControl traduz isso em uma interface única: cadastro, estoque, histórico de ajustes e totais em **real brasileiro (pt-BR)** — demonstrando raciocínio de produto e domínio de regras de negócio no front-end.
O custo real do serviço depende de **quanto de cada pigmento** foi usado e de **qual embalagem/preço** está vigente. O PigControl concentra cadastro, estoque, histórico de ajustes e totais em **uma única aplicação React**, com valores em **pt-BR** — mostrando domínio de **estado**, **regras de negócio no cliente** e **experiência de uso**.
