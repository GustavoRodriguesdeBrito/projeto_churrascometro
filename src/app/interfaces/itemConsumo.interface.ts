/*
    a estrutura das bebidas e proteinas é bem similar,
    então é mais eficiente ter apenas uma interface para manipular os dados
*/
export interface ItemConsumo {
  preco: number;
  consumo_adulto: number;
  consumo_crianca: number;
  consumo_total: number;
  valor_total: number;
}
