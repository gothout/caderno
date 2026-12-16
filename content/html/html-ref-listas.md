Em uma lista de ingredientes, trocar dois itens raramente muda o resultado. Em uma receita, inverter dois passos pode estragar o prato. A escolha entre `ul` e `ol` registra essa diferença.

## Sequências e pares

```html
<ol start="4">
  <li>Execute os testes.</li>
  <li>Confira o relatório.</li>
</ol>
<dl>
  <dt>Build</dt><dd>Geração dos arquivos para publicação.</dd>
  <dt>Deploy</dt><dd>Instalação dessa versão no ambiente escolhido.</dd>
</dl>
```

Um `li` pode conter outra lista. Em listas ordenadas, `reversed` conta de trás para a frente e `value` muda a numeração de um item e dos próximos. Uma lista de comandos pode usar `menu` com filhos `li`. Nas listas de descrição, um ou mais termos `dt` se ligam a uma ou mais descrições `dd`.

## Um quadro de horários

```html
<table>
  <caption>Tempo de estudo em minutos</caption>
  <colgroup><col><col class="tempo"></colgroup>
  <thead><tr><th scope="col">Dia</th><th scope="col">Go</th></tr></thead>
  <tbody>
    <tr><th scope="row">Segunda</th><td>20</td></tr>
    <tr><th scope="row">Terça</th><td>15</td></tr>
  </tbody>
  <tfoot><tr><th scope="row">Total</th><td>35</td></tr></tfoot>
</table>
```

`tr` cria a linha. `th` dá nome à coluna ou à linha e `td` guarda o dado. Separe cabeçalho, corpo e rodapé. `colgroup` e `col` permitem tratar colunas em conjunto. Use `rowspan` e `colspan` para ocupar células vizinhas. Se o cabeçalho for complexo, identifique os títulos com `id` e indique em `headers` os IDs associados a cada dado.

Uma ilustração, gráfico ou trecho de código com legenda pode ficar em `figure`. Posicione `figcaption` no início ou fim do grupo. Teste a compreensão da legenda fora do texto ao redor.
