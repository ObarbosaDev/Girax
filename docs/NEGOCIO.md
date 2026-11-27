# Modelo de negócio da Girax

> Status: hipóteses de trabalho. Nada aqui é tabela oficial até ser validado com clientes reais.
> Fonte da tese: documento "Girax" (v1, agosto de 2026).

## 1. O que a Girax vende

Não vende software de gestão. Vende **dinheiro recuperado e margem protegida**, medidos em reais.
O produto é uma camada de inteligência sobre a operação que o cliente já tem.

## 2. Quem paga e quem usa

| Papel | Quem é | Relação com o produto |
|---|---|---|
| **Pagador** | Dono da oficina ou do grupo | Decide pelo ROI em reais |
| **Usuário diário** | Consultor técnico, mecânico, atendente | Registra veículo, diagnóstico e orçamento |
| **Beneficiário indireto** | Cliente final (dono do carro) | Recebe orçamento claro e lembretes úteis |

Consequência: a tela do mecânico precisa ser rápida (menos de 1 minuto), e a tela do dono precisa falar de dinheiro.

## 3. Receita

### 3.1 Assinatura recorrente (principal)
- Cobrada **por unidade operacional** (oficina, loja de um grupo, concessionária), nunca por usuário.
- Faixas iniciais do documento: R$ 199 / 399 / 799 por mês para oficinas.
- **Taxa de implantação** apenas quando há integração complexa (leitura de DMS, migração de histórico): R$ 2 mil a R$ 10 mil.

### 3.2 O que fica de fora no início
Marketplace de peças, crédito, seguro, garantia estendida e hardware. Cada um depende de dado acumulado e, em alguns casos, de parceiros regulados.

### 3.3 Camada de performance (depois)
Cobrança adicional por resultado pode vir como complemento, nunca como modelo principal. Motivo: não gera receita previsível e depende de uma atribuição que o cliente pode contestar.

## 4. Como o cliente entra (funil comercial)

1. **Diagnóstico gratuito de receita perdida** (analisador de CSV, Sprint 1). É a isca e a prova.
2. **Piloto** com as 3 primeiras oficinas, gratuito ou quase, em troca de dados, feedback e autorização para estudo de caso.
3. **Conversão para pago** após prova de ROI.
4. **Expansão dentro do cliente** (novas unidades) antes de buscar o próximo cliente.

### Termos do piloto (proposta)
- Duração: 60 dias, com data de término escrita.
- Critério de conversão combinado no início, em reais (por exemplo, "se recuperarmos mais de 3x a mensalidade, você passa para o plano pago").
- Cláusula de dados: a Girax pode usar dados **anonimizados e agregados** para benchmarks. Essa cláusula é a base do moat e precisa estar no contrato desde o primeiro cliente.

## 5. Economia da unidade (hipótese)

Cálculo ilustrativo com as premissas do documento (margem bruta de 80%):

| Premissa | Valor |
|---|---|
| Mensalidade (oficina pequena) | R$ 199 |
| Churn mensal | 3,5% (faixa de 2% a 5%) |
| LTV aproximado | R$ 199 × 0,8 ÷ 0,035 ≈ **R$ 4.500** |
| CAC (documento) | R$ 800 a R$ 3.000 |
| Payback | 5 a 19 meses nessa faixa de preço |

Leituras importantes:
1. **O documento tem uma inconsistência a resolver.** O cenário base usa ARPA de R$ 2.490, mas as faixas para oficinas vão só até R$ 799. Esse ARPA só aparece com concessionárias e grupos. Para a fase de oficinas, as projeções devem usar ARPA entre R$ 199 e R$ 799.
2. A R$ 199 por mês, o CAC precisa ficar na parte baixa da faixa. Isso só acontece com venda do fundador e indicação. Tráfego pago não fecha a conta.
3. O custo crítico é gente (implantação e suporte), como o documento já diz. Se uma implantação consumir mais horas do que a margem de alguns meses, o plano de preço precisa subir ou a implantação precisa ser cobrada.

## 6. Métricas

- **North Star**: Receita Incremental Atribuída, por unidade, por mês (regras de atribuição em `REGRAS.md`).
- **Operacionais**: MRR, ARPA, churn, CAC, LTV, NRR, taxa de aprovação de orçamento, margem bruta.
- **Distinguir sempre** grupos vendidos de unidades ativadas.

## 7. Cobrança e inadimplência (proposta)

- Meios: Pix e cartão primeiro. O provedor de cobrança será definido por ADR.
- Atraso: aviso em 5 dias, modo somente leitura após 15 dias. **Dados nunca são apagados por inadimplência.**
- Cancelamento: o cliente pode exportar seus dados (CSV) a qualquer momento.

## 8. Perguntas abertas para o fundador

1. Quem será o sócio com experiência de chão de oficina (risco já citado no documento)?
2. Em qual cidade será a densidade inicial?
3. Qual é a faixa de preço que o fundador estaria disposto a defender na primeira conversa?
4. A cláusula de uso de dados anonimizados será aceita pelos primeiros clientes? Testar nas 10 entrevistas.
