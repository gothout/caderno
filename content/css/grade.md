Em um catálogo, os títulos têm tamanhos diferentes, mas os cartões ainda precisam se alinhar em linhas e colunas. Grid permite definir essa estrutura no elemento que contém a lista.

## Ajuste o número de colunas ao espaço

```css
.grade {
  padding: 0;
  list-style: none;
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
}
.grade article {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.grade a {
  margin-top: auto;
}
```

Leia a expressão de dentro para fora. O mínimo de uma coluna é o menor valor entre toda a largura disponível e 16 unidades da raiz. Isso permite uma coluna ainda menor em aparelhos estreitos. O máximo de uma fração distribui o espaço livre. O navegador cria quantas colunas couberem e recolhe as vazias com `auto-fit`.

Com `border-box` aplicado, a altura do artigo acompanha a célula. Dentro dele, o Flexbox em coluna permite que a margem automática antes do link absorva a sobra. Os links ficam alinhados mesmo com descrições de tamanhos diferentes.

### Experimente e confira

Considere uma grade com três itens, espaço disponível de 810 pixels, raiz de 16 e intervalo de 16. Cabem três colunas de 256, mais dois intervalos de 16, totalizando 800 pixels. Os dez que sobram são repartidos. Reduza a grade para 790 e observe a terceira aula passar à linha seguinte.
