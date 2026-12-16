Quanto tempo você passou em cada tecnologia esta semana? Uma tabela funciona bem quando a resposta depende do encontro entre uma linha e uma coluna. Planeje primeiro o que cada eixo representa.

## Relacione os cabeçalhos aos valores

```html
<table>
  <caption>Tempo de estudo em minutos</caption>
  <thead>
    <tr>
      <th scope="col">Trilha</th>
      <th scope="col">Segunda</th>
      <th scope="col">Terça</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">HTML</th>
      <td>20</td>
      <td>15</td>
    </tr>
    <tr>
      <th scope="row">CSS</th>
      <td>10</td>
      <td>25</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <th scope="row">Total</th>
      <td>30</td>
      <td>40</td>
    </tr>
  </tfoot>
</table>
```

O título da tabela explica a unidade. Cada `tr` forma uma linha. O atributo `scope` indica se o cabeçalho `th` descreve uma coluna ou uma linha. Assim, o valor 25 tem dois contextos, CSS e terça-feira. O rodapé agrupa totais, mas as contas precisam ser feitas por você ou por um programa.

## Planeje o celular

Comece por poucas colunas e títulos curtos. Se uma comparação exigir muitas colunas, envolva a tabela em uma região com rolagem horizontal e nome acessível. Preserve a associação dos cabeçalhos com as células. Use Grid ou Flexbox na trilha de CSS para posicionar o menu e o conteúdo da página.

### Experimente e confira

Acrescente uma trilha de JavaScript com 15 minutos na segunda e 5 na terça. Insira `<tr><th scope="row">JavaScript</th><td>15</td><td>5</td></tr>` antes de fechar o corpo da tabela. Os novos totais são 45 nos dois dias.
