# Estudo: telas, funções e nichos de oficina

Estado: **proposta, aguardando aprovação**. Nada daqui foi construído além da tela Oportunidades.

## 1. A ideia central

O Girax não é "sistema de oficina mecânica". É o sistema que mostra **onde o dinheiro de uma oficina está parado e o que fazer hoje para recebê-lo**. Isso vale para qualquer nicho que orça, executa e cobra serviço. O que muda de um nicho para outro é o vocabulário, o ciclo do serviço e o intervalo de retorno.

Por isso a proposta é um **núcleo único** (cliente, veículo, orçamento, ordem de serviço, recebimento) com **perfis de nicho** que trocam rótulos, ícones, checklists, intervalos de retorno e métricas.

## 2. Nichos e o que cada um muda

| Nicho | Ciclo típico | Retorno natural | Particularidade que o sistema precisa respeitar |
|---|---|---|---|
| Mecânica geral | Orçar, aprovar, executar, entregar | Revisão a cada 6 meses ou 10 mil km | Orçamento com peças e mão de obra separadas |
| Troca de óleo e rápida | Atendimento em minutos | 5 a 10 mil km, ou 6 meses | Volume alto, ticket baixo, lembrete é o negócio |
| Auto elétrica e injeção | Diagnóstico antes do orçamento | Sob demanda | Cobrar o diagnóstico; laudo com fotos |
| Funilaria e pintura | Orçamento por avaliação, seguradora | Raro | Fases (desmontagem, funilaria, pintura, montagem), prazo longo, seguradora como pagador |
| Borracharia e pneus | Balcão | Rodízio a cada 10 mil km | Venda de pneu, alinhamento e balanceamento em pacote |
| Ar-condicionado | Sazonal | Higienização anual | Pico no verão, campanha por estação |
| Estética e polimento | Pacotes e agenda | Manutenção mensal | Agenda por vaga, fotos de antes e depois |
| Som, película, acessórios | Venda mais instalação | Pouco | Venda de produto com estoque |
| Motos | Igual à mecânica, placa e peças próprias | 3 a 6 mil km | Perfil de placa e ícones de moto |
| Frota e caminhões | Contrato com empresa | Por horímetro ou km | Pagador é a empresa, faturamento mensal |
| Retífica e diesel | Serviço longo | Raro | Ordem de serviço longa, peças sob encomenda |

Mecanismo: cada unidade escolhe **um ou mais perfis**. O perfil define os serviços do catálogo, o intervalo de retorno (hoje fixo em 180 dias na regra RN-86), o rótulo das etapas e os cartões do painel.

## 3. Mapa de telas

**Já existem:** Painel, Veículos, Registrar veículo, Diagnóstico (arquivo), Oportunidades (dados de exemplo).

**Operação (o dia a dia)**
1. **Pátio**: quadro das ordens de serviço por etapa (aguardando, em execução, aguardando peça, pronto, entregue). Cartão com placa, serviço, mecânico e tempo parado.
2. **Agenda**: vagas por dia e por box, com encaixe e confirmação por WhatsApp.
3. **Orçamento**: montagem com peças, mão de obra e desconto, envio por link, aprovação pelo cliente.
4. **Ordem de serviço**: checklist de entrada, fotos, itens aprovados, itens extras com nova aprovação.
5. **Clientes**: ficha com histórico, veículos, valor gasto e próximo retorno.

**Dinheiro**
6. **Financeiro**: a receber, recebido, formas de pagamento, comissão por mecânico.
7. **Dinheiro parado**: evolução do detectado e do recuperado, o argumento de venda do Girax.
8. **Relatórios**: por período, por mecânico, por serviço, por origem do cliente.

**Relacionamento**
9. **Retornos**: fila de revisões vencidas por nicho, com mensagem pronta.
10. **Campanhas**: mensagens em lote por segmento (ex.: ar-condicionado antes do verão).
11. **Avaliações**: pedido de nota após a entrega.

**Gestão**
12. **Estoque de peças**: mínimo, giro, peça parada.
13. **Equipe**: papéis (já existem), produtividade, comissão.
14. **Unidades**: comparativo entre unidades, para quem tem rede.
15. **Configurações do nicho**: serviços, intervalos, mensagens, impressos.

## 4. Painel principal (dashboard)

Cartões, na ordem de importância, sempre com o período e a comparação com o anterior:

- Dinheiro detectado, recuperado e taxa de recuperação.
- Ordens em aberto por etapa e tempo médio no pátio.
- Faturamento do mês contra a meta.
- Ticket médio e taxa de aprovação de orçamentos.
- Retornos vencidos e agendados.
- Ocupação da agenda da semana.

Gráficos (só nas cores da paleta, dourado para o dado principal, prata e grafite para o resto):

- **Linha:** faturamento diário do mês contra o mês passado.
- **Barras:** faturamento por serviço e por mecânico.
- **Funil:** orçados, aprovados, executados, recebidos.
- **Barras empilhadas:** recebido, a receber, em atraso.
- **Calendário de calor:** movimento por dia da semana e horário.
- **Medidor:** meta do mês, no estilo do hodômetro que já é a marca do Girax.

## 5. Componentes que faltam

Já existem botão tecla, selo, painel, aviso, campo, tabela e placa. Faltam: abas como componente, quadro de cartões arrastáveis (Pátio), calendário, gráficos, seletor de período, janela de confirmação, painel lateral de detalhe, paginação, linha do tempo da ordem de serviço, upload de fotos, e a barra de ações em lote. Cada um entra no `DESIGN.md` com todos os estados antes de ser usado.

## 6. Ordem sugerida

1. **Painel com gráficos** (dados reais do que já existe, mais exemplo onde falta).
2. **Orçamento**, porque destrava Oportunidades com dados reais e a aprovação pelo cliente.
3. **Ordem de serviço e Pátio**.
4. **Clientes e Retornos**.
5. **Financeiro**.
6. **Perfis de nicho**, começando por mecânica geral, troca de óleo e funilaria.
7. Agenda, campanhas, estoque, avaliações.

## 7. Riscos e limites

- Telas sem banco por trás viram vitrine. Cada tela nova nasce com tabela, regra e teste, ou fica marcada como "Dados de exemplo".
- Nichos demais cedo diluem o produto. Dois perfis primeiro, o resto depois de clientes reais.
- Gráfico só entra onde responde a uma decisão do dono. Nada de gráfico de enfeite.
