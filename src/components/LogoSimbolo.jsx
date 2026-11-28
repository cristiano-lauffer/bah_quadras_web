/**
 * Símbolo do Bah Quadras (a cuia com a bola).
 *
 * O desenho vem de public/logo-bah-quadras.png e é usado como "molde" (máscara CSS):
 * a cor sai da propriedade `color` de quem usa. Assim o mesmo arquivo fica verde
 * no tema claro, verde-claro no tema escuro e branco sobre as faixas escuras.
 * Tamanho e cor ficam no CSS de cada lugar (cabeçalho, rodapé, login, painel).
 */
export default function LogoSimbolo({ className = "" }) {
  return <span className={`logo-marca ${className}`.trim()} aria-hidden="true" />;
}
