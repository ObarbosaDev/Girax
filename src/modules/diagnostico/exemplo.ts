/**
 * Dados de EXEMPLO do diagnóstico. Tudo aqui é fictício: nomes, placas e valores
 * são inventados e a tela os marca como ilustrativos. Nunca representam dados de mercado.
 *
 * As datas são relativas a `hoje`, para o exemplo sempre mostrar o mesmo cenário.
 */

const MS_POR_DIA = 24 * 60 * 60 * 1000;

function haDias(hoje: Date, dias: number): string {
  const d = new Date(hoje.getTime() - dias * MS_POR_DIA);
  const dia = String(d.getUTCDate()).padStart(2, "0");
  const mes = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}/${d.getUTCFullYear()}`;
}

type Linha = readonly [dias: number | string, placa: string, cliente: string, telefone: string, servico: string, valor: string, status: string];

const NOME_LONGO = "Transportadora e Distribuidora Irmãos Albuquerque de Souza & Filhos Ltda";

const LINHAS: readonly Linha[] = [
  // Orçamentos recusados
  [45, "QWE4R56", "Marcos Vinícius Pereira", "(27) 99812-3344", "Pastilhas e discos de freio", "1.280,50", "Recusado"],
  [62, "RTY7U89", "Ana Paula Ferreira", "(27) 99701-2200", "Suspensão dianteira completa", "4.800,00", "Recusado"],
  [21, "UIO1P23", "Carlos Eduardo Lima", "(27) 99655-1098", "Amortecedores traseiros", "2.300,00", "Recusado"],
  [90, "ASD4F56", "Fernanda Oliveira", "", "Correia dentada e tensor", "1.150,00", "Recusado"],
  [33, "GHJ8K12", "Roberto Alves", "(27) 3322-4455", "Embreagem completa", "2.950,00", "Recusado"],
  [120, "LZX3C45", NOME_LONGO, "(27) 3345-9000", "Revisão de frota: freios e pneus (3 veículos)", "6.750,00", "Recusado"],
  // Pendentes vencidos
  [40, "VBN6M78", "Juliana Costa", "(27) 99544-7788", "Bateria 60Ah", "620,00", "Pendente"],
  [25, "POI9U87", "Paulo Henrique Rocha", "", "Alinhamento e balanceamento", "180,00", "Pendente"],
  // Pendentes ainda em aberto
  [6, "MNB2V34", "Luciana Martins", "(27) 99433-6677", "Troca de óleo e filtros", "350,00", "Pendente"],
  [3, "CXZ5A67", "Diego Santos", "(27) 99322-5566", "Pastilhas dianteiras", "420,00", "Pendente"],
  // Recusado e depois aprovado: já foi recuperado, não conta
  [80, "FGH1J23", "Thiago Nunes", "(27) 99211-4433", "Freios", "900,00", "Recusado"],
  [30, "FGH1J23", "Thiago Nunes", "(27) 99211-4433", "Freios", "880,00", "Aprovado"],
  // Mesmo dia: aprovou o óleo e recusou a suspensão
  [50, "KLM8N90", "Beatriz Gomes", "(27) 99100-3322", "Troca de óleo", "350,00", "Aprovado"],
  [50, "KLM8N90", "Beatriz Gomes", "(27) 99100-3322", "Suspensão", "2.780,00", "Recusado"],
  // Aprovados recentes
  [12, "PLM4O56", "Sérgio Barros", "(27) 99099-8877", "Troca de óleo", "320,00", "Aprovado"],
  [15, "OKN7I89", "Camila Dias", "", "Alinhamento", "160,00", "Aprovado"],
  [9, "IJB1H23", "Vinícius Araújo", "(27) 99988-7766", "Revisão de 30.000 km", "1.450,00", "Aprovado"],
  [18, "UHV5G67", "Renata Borges", "(27) 99877-6655", "Troca de pastilhas", "520,00", "Aprovado"],
  [27, "YGT9F01", "Gustavo Mendes", "(27) 99766-5544", "Embreagem", "2.800,00", "Aprovado"],
  [35, "TFR2D34", "Larissa Pinto", "(27) 99655-4433", "Correia dentada", "980,00", "Aprovado"],
  [4, "RDE6S78", "Henrique Cardoso", "(27) 99544-3322", "Troca de óleo", "340,00", "Aprovado"],
  [2, "EWS0A12", "Patrícia Moura", "(27) 99433-2211", "Bateria", "690,00", "Aprovado"],
  // Retornos vencidos: último serviço há mais de 180 dias
  [260, "ZAQ3W45", "Marcelo Teixeira", "(27) 99088-1122", "Troca de óleo", "330,00", "Aprovado"],
  [410, "ZAQ3W45", "Marcelo Teixeira", "(27) 99088-1122", "Revisão geral", "1.200,00", "Aprovado"],
  [300, "XSW6E78", "Aline Freitas", "(27) 99977-2211", "Troca de óleo", "310,00", "Aprovado"],
  [200, "CDE9R01", "Rodrigo Nogueira", "", "Alinhamento", "170,00", "Aprovado"],
  [185, "VFR2T34", "Bruna Siqueira", "(27) 3333-1234", "Revisão", "1.100,00", "Aprovado"],
  // Linhas com problema, para mostrar a conferência da leitura
  ["31/02/2026", "BGT5Y67", "Data impossível", "", "Teste", "100,00", "Aprovado"],
  [14, "NHY8U90", "Status desconhecido", "", "Teste", "100,00", "Em análise"],
  // Repetição exata da primeira linha
  [45, "QWE4R56", "Marcos Vinícius Pereira", "(27) 99812-3344", "Pastilhas e discos de freio", "1.280,50", "Recusado"],
];

/** Gera o CSV de exemplo, no padrão brasileiro (ponto e vírgula, vírgula decimal). */
export function gerarCsvDeExemplo(hoje: Date): string {
  const linhas = LINHAS.map(([dias, placa, cliente, telefone, servico, valor, status]) => {
    const data = typeof dias === "number" ? haDias(hoje, dias) : dias;
    const campos = [data, placa, cliente, telefone, servico, valor, status];
    return campos.map((c) => (c.includes(";") || c.includes('"') ? `"${c.replace(/"/g, '""')}"` : c)).join(";");
  });
  return ["Data;Placa;Cliente;Telefone;Serviço;Valor;Status", ...linhas].join("\n");
}
