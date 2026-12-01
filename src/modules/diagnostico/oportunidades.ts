import { formatar } from "@/lib/dinheiro";
import type { Oportunidade } from "./analisar";
import { telefoneValido } from "./linha";
import { normalizar } from "./texto";

export type Aba = "todas" | "orcamentos" | "retornos" | "sem_telefone";
export type CampoDeOrdem = "valor" | "idade";
export type Direcao = "asc" | "desc";

const PERTENCE: Record<Aba, (o: Oportunidade) => boolean> = {
  todas: () => true,
  orcamentos: (o) => o.tipo === "orcamento_perdido",
  retornos: (o) => o.tipo === "retorno_vencido",
  sem_telefone: (o) => !o.temContato,
};

/** Texto em que a busca procura: placa, cliente e serviço, sem acento e sem caixa. */
const textoDeBusca = (o: Oportunidade): string => normalizar(`${o.placa} ${o.cliente ?? ""} ${o.servico ?? ""}`);

/** Filtra por aba e por texto. A busca por placa ignora hífen e espaço, porque `normalizar` os troca por espaço. */
export function filtrar(
  lista: readonly Oportunidade[],
  { aba, busca }: { aba: Aba; busca: string },
): Oportunidade[] {
  const termo = normalizar(busca);
  const semEspacos = termo.replace(/\s/g, "");
  return lista.filter((o) => {
    if (!PERTENCE[aba](o)) return false;
    if (!termo) return true;
    const alvo = textoDeBusca(o);
    return alvo.includes(termo) || alvo.replace(/\s/g, "").includes(semEspacos);
  });
}

/** Quantidade em cada aba, sobre a lista inteira. A busca não muda os números das abas. */
export function contarPorAba(lista: readonly Oportunidade[]): Record<Aba, number> {
  const abas = Object.keys(PERTENCE) as Aba[];
  return Object.fromEntries(abas.map((aba) => [aba, lista.filter(PERTENCE[aba]).length])) as Record<Aba, number>;
}

/** Ordena sem alterar a lista original. No empate, a placa mantém a ordem estável. */
export function ordenar(
  lista: readonly Oportunidade[],
  campo: CampoDeOrdem,
  direcao: Direcao,
): Oportunidade[] {
  const valorDe = (o: Oportunidade) => (campo === "valor" ? o.valor : o.idadeEmDias);
  const sinal = direcao === "desc" ? -1 : 1;
  return [...lista].sort((a, b) => sinal * (valorDe(a) - valorDe(b)) || a.placa.localeCompare(b.placa));
}

const primeiroNome = (nome: string | undefined) => nome?.trim().split(/\s+/)[0];

/**
 * Mensagem pronta para o cliente. O orçamento perdido cita o serviço e o valor; o retorno vencido fala em meses
 * desde a última revisão e não cita valor, porque o valor do retorno é só uma estimativa.
 */
export function mensagemDeWhatsApp(o: Oportunidade, nomeDaUnidade: string): string {
  const abertura = primeiroNome(o.cliente) ? `Olá, ${primeiroNome(o.cliente)}!` : "Olá!";
  if (o.tipo === "retorno_vencido") {
    const meses = Math.max(1, Math.floor(o.idadeEmDias / 30));
    return `${abertura} Aqui é da ${nomeDaUnidade}. Já faz ${meses} meses desde a última revisão do seu veículo de placa ${o.placa}. Quer agendar a próxima?`;
  }
  const servico = o.servico ?? "serviço";
  return `${abertura} Aqui é da ${nomeDaUnidade}. O orçamento de ${servico} do seu veículo de placa ${o.placa}, de ${formatar(o.valor)}, continua disponível. Quer que eu reserve um horário?`;
}

/**
 * Link do WhatsApp com a mensagem pronta (o MVP usa `wa.me`, sem API). Devolve `null` quando o telefone não é
 * válido, para a tela nunca oferecer um link quebrado.
 */
export function linkDoWhatsApp(telefone: string | undefined, mensagem: string): string | null {
  if (!telefoneValido(telefone)) return null;
  const digitos = (telefone ?? "").replace(/\D/g, "");
  const completo = digitos.length <= 11 ? `55${digitos}` : digitos;
  return `https://wa.me/${completo}?text=${encodeURIComponent(mensagem)}`;
}
