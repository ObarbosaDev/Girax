# Diagnóstico de receita perdida

O diagnóstico é a ferramenta de venda da Girax (cap. 15 da tese): a oficina entrega um CSV e recebe, em reais, quanto dinheiro estava parado. A venda nasce do número, não do discurso.

As regras estão em `docs/REGRAS.md` (RN-80 a RN-89). Este documento descreve o fluxo, o formato do arquivo e as decisões.

## Estado atual

Funcionando em `/diagnostico`: leitura do CSV, relatório, conferência da leitura, dados de exemplo e todos os estados (inicial, carregando, erro, vazio, texto longo, celular, tema claro e escuro).

- **Motor:** `src/modules/diagnostico` (leitura, regras e cálculo, tudo puro e testado).
- **Tela:** `src/app/diagnostico`.
- **Dados de exemplo:** `exemplo.ts`, claramente fictícios, com os casos que importam: recusado já recuperado, aprovado e recusado no mesmo dia, nome de cliente muito longo, linhas rejeitadas e uma duplicada.

Ainda não existe: guardar ou compartilhar o relatório (de propósito, ver Privacidade) e importar planilhas `.xlsx` (só CSV).

## Fluxo

1. **Escolher o arquivo** (ou usar dados de exemplo, claramente marcados como fictícios).
2. **Conferir a leitura:** quantas linhas foram aceitas, quantas rejeitadas e por quê, quantas duplicadas.
3. **Ver o relatório:** o dinheiro detectado, de onde ele vem e quais são as oportunidades.

## Privacidade (RN-83)

Tudo roda no navegador. O arquivo não sai do computador de quem o abriu, e nada é gravado. Isso permite fazer o diagnóstico numa oficina que ainda não é cliente, sem tratar dados pessoais dos clientes dela no servidor da Girax.

Consequência: o relatório não pode ser salvo nem reaberto depois. Quem quiser guardar usa a impressão do navegador. Salvar relatórios exigirá contrato e uma decisão própria.

## Formato do arquivo

CSV, com separador `;` ou `,` (detectado sozinho), em UTF-8 ou Windows-1252 (o padrão do Excel no Brasil).

| Campo | Obrigatório | Cabeçalhos reconhecidos (exemplos) | Formato |
|---|:-:|---|---|
| Data | sim | data, data do orçamento, emissão, dt | `27/11/2026` ou `2026-11-27` |
| Placa | sim | placa, veículo, placa do veículo | `ABC1D23` ou `ABC-1234` (normalizada em 7 caracteres) |
| Valor | sim | valor, total, valor total, preço | `1.234,56`, `R$ 350,00` ou `350.00` |
| Status | sim | status, situação, aprovação | aprovado, recusado, pendente e variações |
| Cliente | não | cliente, nome, proprietário | texto |
| Telefone | não | telefone, celular, whatsapp, contato | texto |
| Serviço | não | serviço, descrição, item | texto |
| Quilometragem | não | km, quilometragem | número |

### Status reconhecidos (RN-85)

| Vira | Aceita, entre outros |
|---|---|
| aprovado | aprovado, aprovada, executado, finalizado, concluído, pago, faturado |
| recusado | recusado, recusada, reprovado, negado, cancelado, não aprovado |
| pendente | pendente, aberto, em aberto, aguardando, orçamento, enviado |

## O que o relatório mostra

| Bloco | Como é calculado |
|---|---|
| **Dinheiro detectado** | Soma de orçamentos perdidos (RN-86) e retornos vencidos (RN-88), sem dupla contagem (RN-89) |
| **Orçamentos perdidos** | Quantidade e valor, com a idade de cada um |
| **Retornos vencidos** | Quantidade e valor **estimado** |
| **Com contato** | Parte do detectado cujo cliente tem telefone (RN-22). É a parte que dá para trabalhar hoje |
| **Sem contato** | O restante, para a oficina saber que falta cadastro |
| **Taxa de aprovação** | Aprovados sobre aprovados, recusados e perdidos |
| **Oportunidades** | Lista ordenada por valor, com veículo, cliente, motivo e idade |

### Linguagem (RN-02 e RN-82)

O relatório diz **"detectado"**, nunca "recuperável" nem "você vai ganhar". Retornos mostram "estimativa". Nenhum número do diagnóstico é promessa de receita.

## O que o diagnóstico não faz

- Não calcula margem nem retrabalho, porque o arquivo não traz custo.
- Não identifica serviços adicionais não vendidos, porque isso exige o diagnóstico técnico do veículo.
- Não grava nem envia nada.

Margem entra quando o arquivo trouxer custo de peças e mão de obra (RN-50).

## Limites

Arquivos de até 5 MB e 50.000 linhas. Acima disso o diagnóstico avisa e não tenta processar.
