/**
 * Mapa de cenas do video-pitch da GIRAX.
 * frame = frame global na composicao GiraxPitch (30 fps).
 */
export const FPS = 30;

export const tc = (frame) => {
  const t = frame / FPS;
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

export const SCENES = [
  { id: "00-1-mostrador", act: "ATO 0", title: "0.1 · o mostrador se constrói", frame: 200 },
  { id: "00-2-carro", act: "ATO 0", title: "0.2 · o carro entra e escorre dinheiro", frame: 620 },
  { id: "00-3-wordmark", act: "ATO 0", title: "0.3 · o wordmark trava", frame: 830 },
  { id: "01-0-placa", act: "ATO I", title: "placa · O DINHEIRO QUE ESCAPA", frame: 968 },
  { id: "01-1-cadeia", act: "ATO I", title: "1.1 · a cadeia real", frame: 1400 },
  { id: "01-2-vazamentos", act: "ATO I", title: "1.2 · os vazamentos", frame: 2400 },
  { id: "01-3-numeros", act: "ATO I", title: "1.3 · o tamanho do mercado", frame: 2700 },
  { id: "01-3-alinha", act: "ATO I", title: "1.3 · os números apagam", frame: 3110 },
  { id: "02-0-placa", act: "ATO II", title: "placa · A CAMADA QUE FALTA", frame: 3248 },
  { id: "02-1-perguntas", act: "ATO II", title: "2.1 · as perguntas", frame: 3590 },
  { id: "02-1-palavras", act: "ATO II", title: "2.1 · decisão, ação, recuperação, margem", frame: 3720 },
  { id: "02-2-posicionamento", act: "ATO II", title: "2.2 · o posicionamento", frame: 4040 },
  { id: "02-3-camadas", act: "ATO II", title: "2.3 · não é um ERP", frame: 4760 },
  { id: "03-0-placa", act: "ATO III", title: "placa · DO CARRO AO DINHEIRO", frame: 5048 },
  { id: "03-1-perguntas", act: "ATO III", title: "3.1 · as duas perguntas", frame: 5380 },
  { id: "03-2-scan", act: "ATO III", title: "3.2 · a varredura do carro", frame: 5600 },
  { id: "03-2-soma", act: "ATO III", title: "3.2 · os R$ 2.780 e o celular", frame: 6020 },
  { id: "03-2-bandeja", act: "ATO III", title: "3.2 · a fila de recuperação segura a queda", frame: 6240 },
  { id: "03-3-celular", act: "ATO III", title: "3.3 · menos de 1 minuto", frame: 6700 },
  { id: "03-4-motor1", act: "ATO III", title: "3.4 · motor 01 · recuperação", frame: 6960 },
  { id: "03-4-motor2", act: "ATO III", title: "3.4 · motor 02 · margem", frame: 7300 },
  { id: "03-4-motor3", act: "ATO III", title: "3.4 · motor 03 · retorno", frame: 7640 },
  { id: "03-5-funil", act: "ATO III", title: "3.5 · a cadeia da honestidade", frame: 8120 },
  { id: "04-0-placa", act: "ATO IV", title: "placa · O VEÍCULO GANHA IDENTIDADE", frame: 8378 },
  { id: "04-1-passport", act: "ATO IV", title: "4.1 · vehicle passport", frame: 8820 },
  { id: "04-1-oficinas", act: "ATO IV", title: "4.1 · troca de oficina", frame: 9100 },
  { id: "04-2-dms", act: "ATO IV", title: "4.2 · concessionária", frame: 9560 },
  { id: "04-2-cadeia", act: "ATO IV", title: "4.2 · detectado não é realizado", frame: 9720 },
  { id: "05-0-placa", act: "ATO V", title: "placa · COMO ISSO VIRA EMPRESA", frame: 9818 },
  { id: "05-1-concorrencia", act: "ATO V", title: "5.1 · um mercado cheio, uma camada vazia", frame: 10370 },
  { id: "05-2-icp", act: "ATO V", title: "5.2 · a escada do ICP", frame: 10790 },
  { id: "05-3-modelo", act: "ATO V", title: "5.3 · o modelo de receita", frame: 11160 },
  { id: "05-4-zero-capital", act: "ATO V", title: "5.4 · zero capital", frame: 11680 },
  { id: "06-0-placa", act: "ATO VI", title: "placa · POR QUE PODE MORRER", frame: 11798 },
  { id: "06-1-riscos", act: "ATO VI", title: "6.1 · o maior risco", frame: 12160 },
  { id: "06-2-moat", act: "ATO VI", title: "6.2 · alguns dados são moat", frame: 12420 },
  { id: "06-3-fases", act: "ATO VI", title: "6.3 · as dez fases", frame: 12820 },
  { id: "06-4-north-star", act: "ATO VI", title: "6.4 · north star metric", frame: 12990 },
  { id: "06-5-veredito", act: "ATO VI", title: "6.5 · o veredito", frame: 13340 },
  { id: "07-1-volta", act: "ATO 7", title: "7.1 · o dinheiro volta para o carro", frame: 13660 },
  { id: "07-2-fecho", act: "ATO 7", title: "7.2 · a leitura se completa", frame: 14040 },
];
