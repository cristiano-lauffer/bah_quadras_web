// =========================================================
// Envio de FOTOS para a API (POST /uploads).
// As telas leem o arquivo como data URL para mostrar a prévia; aqui ele é enviado
// e volta o endereço público, que é o que fica salvo na quadra, no perfil etc.
//
// Antes de enviar, prepararFoto() reduz a foto para no máximo 1600px e comprime.
// Assim uma foto de celular (4–10 MB) vira ~200–500 KB: cabe no limite de 5 MB
// da API, sobe rápido mesmo pela internet e deixa o site leve para quem abre.
// =========================================================
import { api } from "./api.js";

export const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"];
/** Tamanho máximo do arquivo ESCOLHIDO (antes de reduzir). */
export const MAX_FOTO_ORIGINAL = 25 * 1024 * 1024;

const LADO_MAXIMO = 1600; // px no lado maior: nítido nos cards, nos detalhes e em telas de alta densidade
const QUALIDADE = 0.82;

export const ehDataUrl = (valor) => typeof valor === "string" && valor.startsWith("data:");

/** Envia a foto (data URL) e devolve o endereço dela. Endereços http(s) passam direto. */
export async function enviarFoto(valor) {
  if (!ehDataUrl(valor)) return valor;
  const { url } = await api("/uploads", { metodo: "POST", corpo: { arquivo: valor } });
  return url;
}

/** Lê um File como data URL (para prévia e envio). */
export function lerArquivo(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(leitor.result);
    leitor.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
    leitor.readAsDataURL(arquivo);
  });
}

function carregarImagem(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Não foi possível abrir a foto."));
    img.src = dataUrl;
  });
}

/** Confere tipo e tamanho do arquivo escolhido. Devolve a mensagem de erro ou "". */
export function validarFoto(arquivo) {
  if (!TIPOS_FOTO.includes(arquivo.type)) return "Use uma foto JPG, PNG ou WebP.";
  if (arquivo.size > MAX_FOTO_ORIGINAL) return "A foto precisa ter até 25 MB.";
  return "";
}

/**
 * Lê a foto escolhida, reduz para no máximo `ladoMaximo` px e comprime.
 * Devolve uma data URL pronta para prévia e para enviarFoto().
 * PNG e WebP mantêm a transparência (logos); fotos JPG viram JPG comprimido.
 */
export async function prepararFoto(arquivo, ladoMaximo = LADO_MAXIMO) {
  const original = await lerArquivo(arquivo);
  let img;
  try {
    img = await carregarImagem(original);
  } catch {
    return original; // o navegador não conseguiu abrir: envia como veio (a API confere)
  }

  const escala = Math.min(1, ladoMaximo / Math.max(img.naturalWidth, img.naturalHeight));
  const largura = Math.max(1, Math.round(img.naturalWidth * escala));
  const altura = Math.max(1, Math.round(img.naturalHeight * escala));
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");

  const temTransparencia = arquivo.type !== "image/jpeg";
  if (!temTransparencia) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, largura, altura);
  }
  ctx.drawImage(img, 0, 0, largura, altura);

  let reduzida = canvas.toDataURL(temTransparencia ? "image/webp" : "image/jpeg", QUALIDADE);
  // Navegador sem WebP (Safari antigo): volta como PNG, que também mantém a transparência
  if (temTransparencia && !reduzida.startsWith("data:image/webp")) reduzida = canvas.toDataURL("image/png");

  return reduzida.length < original.length ? reduzida : original;
}
