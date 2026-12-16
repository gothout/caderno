A primeira coisa que o navegador recebe é texto. Para construir o DOM, ele identifica tags, atributos, comentários e trechos que devem aparecer na tela. Duas grafias que parecem equivalentes para a gente podem virar árvores bem diferentes.

## Como ler uma tag

```html
<p class="aviso" lang="pt-BR">
  Seu plano tem <strong>3 aulas</strong> para hoje.
</p>
<!-- Revisar o texto se a meta mudar. -->
```

A abertura identifica o elemento e seus atributos. A tag de fechamento delimita o conteúdo. Feche primeiro o elemento mais interno. Se fechar o parágrafo antes de `strong`, o navegador pode criar outro elemento para recuperar a estrutura. Compare o código-fonte com a aba Elements do DevTools.

Alguns elementos, como `img`, `input`, `br`, `meta` e `link`, são vazios. Eles não têm filhos nem tag final. A barra em `<div />` não encerra uma div em HTML.

## Presença ou valor

```html
<input disabled="false" value="Ainda bloqueado">
<input value="Pode editar">
<p>2 &lt; 5 &amp; 8 &gt; 3</p>
```

Em atributos booleanos como `disabled` e `required`, a presença basta para ativar o comportamento. Remova o atributo para desativá-lo. Em JavaScript, atribuir `false` à propriedade `campo.disabled` também funciona. Já `contenteditable` aceita valores enumerados. Nesse caso, a palavra `false` tem significado.

Use aspas nos valores. Escreva `&lt;` para exibir o sinal de menor e `&amp;` para representar o próprio caractere de início de uma referência. Em um exemplo de HTML dentro de `code`, os sinais das tags ainda precisam ser escapados.

## Comentários

Um comentário começa com `<!--` e termina com `-->`. Não aninhe comentários. Quem abre a página pode inspecioná-los. Guarde ali uma pista para a equipe e mantenha dados privados fora do documento.
