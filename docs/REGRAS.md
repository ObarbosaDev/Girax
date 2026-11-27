# Regras de negócio

> Cada regra tem um código (RN-xx) para ser citada em testes e no código.
> Valores marcados com **[param]** são parâmetros configuráveis por unidade, não constantes. Os padrões são hipóteses a validar nas entrevistas.

## 1. Princípios

- **RN-01 · Dinheiro em centavos inteiros**, com moeda explícita por unidade (padrão BRL). Nunca ponto flutuante.
- **RN-02 · Honestidade do funil.** Valor "detectado" nunca é somado a receita. Só o "realizado" é receita.
- **RN-03 · Rastreabilidade.** Toda mudança de estado de uma oportunidade gera um evento imutável (quem, quando, de qual estado para qual, evidência). Eventos nunca são editados nem apagados.
- **RN-04 · Isolamento.** Dados de uma unidade nunca são visíveis a outra, salvo dentro da mesma organização (grupo) e conforme o papel do usuário.

## 2. Orçamento e aprovação

- **RN-10** Um orçamento tem itens. Cada item pode ser aprovado, recusado ou ficar pendente.
- **RN-11 · Aprovação parcial.** Itens aprovados viram serviço. Os demais entram automaticamente na fila de oportunidades (caso do documento: óleo aprovado, R$ 2.780 em pastilhas, alinhamento e amortecedores vão para recuperação).
- **RN-12 · Validade do orçamento: 15 dias [param].** Depois disso os itens pendentes viram oportunidades "detectadas" e o orçamento é marcado como expirado.
- **RN-13 · Aprovação pelo cliente** ocorre por link público com token único, sem login. O token expira com o orçamento. Cada resposta registra data, hora e origem como evidência.
- **RN-14** Alterar preço de um orçamento já enviado cria uma nova versão. A versão anterior é preservada.

## 3. Funil de oportunidades (Motor 1)

Estados: `detectado → qualificado → trabalhado → aprovado → realizado`, mais os terminais `perdido` e `descartado`.

- **RN-20 · Origens de uma oportunidade:** item de orçamento não aprovado ou expirado; serviço identificado no diagnóstico e não orçado; revisão vencida (Motor 3).
- **RN-21 · Sem duplicidade.** No máximo uma oportunidade aberta por veículo + tipo de serviço.
- **RN-22 · Qualificação.** Uma oportunidade detectada só passa a qualificada se: o cliente tem canal de contato válido, o cliente não pediu para não ser contatado, o veículo não foi marcado como vendido, e o valor é maior ou igual a um mínimo **[param, padrão R$ 0]**.
- **RN-23 · Trabalhado** exige ao menos uma ação registrada (mensagem enviada, ligação, visita). Sem ação registrada não há "trabalhado".
- **RN-24 · Aprovado** quando o cliente aprova o item (pelo link ou por registro do consultor).
- **RN-25 · Realizado** exige vínculo com serviço executado e pagamento. O valor realizado é o valor efetivamente pago, não o orçado.
- **RN-26 · Registro manual** de "realizado" é permitido, mas fica marcado como **declarado** e aparece separado dos realizados com evidência. Relatórios mostram os dois.
- **RN-27 · Transições.** Só avançam na ordem acima ou vão para `perdido` ou `descartado`. Reabrir é permitido e gera evento próprio.
- **RN-28 · Oportunidade parada.** Sem movimento por 30 dias **[param]**, a oportunidade é sinalizada como "esfriando" na fila.

## 4. Atribuição (North Star: Receita Incremental Atribuída)

É a regra mais sensível: decide quanto da receita a Girax pode dizer que gerou. Deve errar para o lado conservador.

- **RN-30** Conta como **atribuída** apenas a receita de uma oportunidade que: (a) foi detectada pelo sistema, (b) teve ao menos uma ação de recuperação registrada (RN-23) **antes** da aprovação, (c) foi aprovada dentro da janela de atribuição de 30 dias após a última ação **[param]**.
- **RN-31** Aprovação espontânea, sem ação registrada, **não conta** como atribuída. Aparece em "recuperada sem ação", só como informação.
- **RN-32** Itens aprovados no orçamento original não são incrementais e nunca entram na métrica.
- **RN-33** Uma mesma receita não é atribuída duas vezes (por exemplo, por dois motores).

## 5. Retorno de cliente (Motor 3)

- **RN-40 · Janela de manutenção** por tipo de serviço, em quilometragem e meses, o que vier primeiro. Padrões de partida **[param]**: troca de óleo 6 meses ou 10.000 km; revisão geral 12 meses ou 15.000 km.
- **RN-41 · Sem spam.** No máximo 1 contato de retorno por cliente a cada 30 dias **[param]**.
- **RN-42 · Opt-out** do cliente é respeitado imediatamente e em todas as unidades da organização.
- **RN-43** Quilometragem estimada quando não há leitura recente usa a média de uso do próprio veículo, e é rotulada como estimativa.

## 6. Inteligência de margem (Motor 2)

- **RN-50 · Margem do serviço** = (preço − custo de peças − custo de mão de obra) ÷ preço.
- **RN-51 · Alerta só com amostra mínima.** Compara com a mediana histórica da própria unidade, apenas com pelo menos 10 serviços do mesmo tipo **[param]**. Abaixo disso o sistema mostra "dados insuficientes", nunca um alerta.
- **RN-52** Desvio acima de 5 pontos percentuais **[param]** abaixo da mediana gera alerta, com impacto estimado em reais e causa provável quando houver evidência (por exemplo, peça comprada acima da média).
- **RN-53 · Retrabalho candidato:** mesmo veículo e mesmo sistema em até 30 dias ou 1.000 km **[param]**. O consultor confirma ou descarta. Só confirmados entram na taxa de retrabalho.
- **RN-54** O mecânico não vê custo nem margem. Só dono e gerente.

## 7. Veículo, cliente e histórico (Vehicle Passport)

- **RN-60** O veículo é identificado pela placa (normalizada) e, quando houver, pelo chassi. Existe independente da oficina.
- **RN-61** Histórico de uma oficina nunca é exibido a outra sem autorização do proprietário do veículo.
- **RN-62** Quilometragem não pode diminuir. Uma leitura menor que a anterior exige confirmação e gera alerta de possível erro.

## 8. Acesso e papéis

| Papel | Pode |
|---|---|
| **Dono** | Tudo da unidade, incluindo margem, resultados, membros e cobrança |
| **Gerente** | Tudo da unidade, incluindo margem e resultados, exceto cobrança. Gerencia consultores e mecânicos (RN-92) |
| **Consultor** | Orçamentos, clientes, fila de oportunidades |
| **Mecânico** | Veículo, diagnóstico, fotos. Sem valores de custo e margem |
| **Grupo (organização)** | Visão consolidada das unidades do grupo |

## 9. LGPD e dados

- **RN-70** O dono da oficina é o controlador dos dados dos clientes dele. A Girax atua como operadora.
- **RN-71** Contato por WhatsApp exige base legal registrada (consentimento ou execução do serviço) e oferece opt-out.
- **RN-72** Dados usados em benchmark são anonimizados e agregados, com mínimo de unidades por grupo comparado **[param, padrão 5]** para impedir identificação.
- **RN-73** Exclusão a pedido do titular é atendida sem apagar eventos de auditoria: o dado pessoal é anonimizado e o evento permanece.
- **RN-74** Exportação completa dos dados da unidade em CSV, a qualquer momento.

## 10. Importação (Analisador de CSV)

- **RN-80** Importação nunca altera dados em silêncio. Mostra uma prévia com linhas aceitas, rejeitadas e o motivo.
- **RN-81** Linhas duplicadas (mesma placa, data e valor) são sinalizadas, não descartadas.
- **RN-82** O diagnóstico gratuito usa os mesmos motores do produto, e seus valores seguem RN-02: tudo é "detectado", nunca "garantido".
- **RN-83 · Processamento no navegador.** No diagnóstico, o arquivo é lido e calculado no próprio navegador. Nada é enviado ao servidor nem gravado.
- **RN-84 · Colunas.** São obrigatórias data, placa, valor e status. São opcionais cliente, telefone, serviço e quilometragem. O cabeçalho é reconhecido por sinônimos, sem diferenciar maiúsculas, minúsculas e acentos.
- **RN-85 · Status.** O status é normalizado em três valores: aprovado, recusado e pendente. Um status que não se reconhece **rejeita a linha**, com o motivo. O sistema nunca presume.
- **RN-86 · Orçamento perdido.** É o orçamento recusado, ou pendente há mais de 15 dias (RN-12). Pendente com até 15 dias é "em aberto" e **não** entra como perdido.
- **RN-87 · Não conta o que já foi recuperado.** Se o mesmo veículo teve um orçamento aprovado depois da data do orçamento perdido, e o mesmo serviço quando a coluna existe, o item não é contado. Na dúvida, não conta: o erro vai sempre para baixo.
- **RN-88 · Retorno vencido.** É o veículo cujo último serviço aprovado tem mais de 180 dias **[param]** (RN-40). O valor é **estimado** pela mediana dos serviços aprovados desse veículo, e aparece sempre rotulado como estimativa.
- **RN-89 · Sem dupla contagem (RN-33).** Um veículo com orçamento perdido contado não entra também como retorno vencido.

## 11. Contas, membros e convites

- **RN-90 · Cadastro.** Quem se cadastra cria uma organização e uma unidade e passa a ser **dono** delas.
- **RN-91 · Última pessoa dona.** Toda unidade tem pelo menos um dono. O último dono não pode ser removido nem rebaixado.
- **RN-92 · Quem convida quem.** O dono pode convidar para qualquer papel. O gerente só convida consultores e mecânicos. Consultor e mecânico não convidam.
- **RN-93 · Convite.** O convite tem papel definido, vale uma única vez e expira em 7 dias **[param]**. O token é guardado só como hash.
- **RN-94 · Unidade ativa.** O usuário só age na unidade em que é membro. O servidor confere o vínculo em toda requisição, sem confiar no que o navegador informa.
- **RN-95 · Permissões por papel**, conforme a matriz abaixo.

| Ação | Dono | Gerente | Consultor | Mecânico |
|---|:-:|:-:|:-:|:-:|
| Registrar veículo, diagnóstico e fotos | sim | sim | sim | sim |
| Criar e enviar orçamento | sim | sim | sim | não |
| Trabalhar a fila de oportunidades | sim | sim | sim | não |
| Editar dados de cliente | sim | sim | sim | não |
| Ver custos e margem (RN-54) | sim | sim | não | não |
| Ver resultados e dinheiro recuperado | sim | sim | não | não |
| Gerir membros e convites | sim | sim (RN-92) | não | não |
| Gerir cobrança da unidade | sim | não | não | não |
