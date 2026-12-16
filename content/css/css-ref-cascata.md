A especificidade só desempata regras que chegaram à mesma etapa da cascata. Em um projeto com biblioteca de componentes, comece identificando a origem, a importância e a camada.

```css
@layer base, componentes, ajustes;
@layer componentes {
  .painel .lista .item { color: brown; }
}
@layer ajustes {
  .item { color: navy; }
}
```

## Siga a disputa

O exemplo reúne regras normais do autor. A última camada declarada tem preferência e o item fica azul. Uma regra normal fora de camadas tem preferência sobre as normais dentro delas. Para declarações importantes, a ordem das camadas se inverte. Evite adicionar `!important` antes de descobrir a causa.

Em ordem crescente de precedência, vêm os estilos normais do navegador, do usuário e do autor, as animações, os estilos importantes do autor, do usuário e do navegador e os valores em transição. O estilo inline do autor tem tratamento próprio dentro da sua faixa.

Compare IDs, depois classes, atributos e pseudo-classes e depois nomes de elementos e pseudo-elementos. Se ainda houver empate, considere a proximidade de escopo e a ordem em que as regras aparecem.

## Voltar a um valor

- `inherit` usa o valor computado do pai.
- `initial` usa o valor inicial da propriedade.
- `unset` herda se a propriedade normalmente herda. Caso contrário usa o valor inicial.
- `revert` recua na origem e `revert-layer` permite recuar na camada.

Abra o inspetor no filho. Desative a regra vencedora por alguns segundos e observe qual regra assume seu lugar.
