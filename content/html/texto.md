Pense em duas listas da sua estante. Uma contém os materiais necessários. A outra descreve os passos de um exercício. A ordem faz diferença apenas na segunda, e o HTML permite registrar essa diferença.

## Organize ideias e etapas

```html
<h2>Preparação</h2>
<p>Separe <strong>dez minutos</strong> para a prática.</p>
<ul>
  <li>Editor de texto</li>
  <li>Navegador</li>
</ul>
<h2>Atividade</h2>
<ol>
  <li>Abra o arquivo <code>index.html</code>.</li>
  <li>Adicione um parágrafo.</li>
  <li>Salve e atualize o navegador.</li>
</ol>
```

Cada `li` é um item. A lista ordenada, `ol`, fornece a numeração e acompanha as mudanças quando você insere outro passo. A lista `ul` reúne itens sem uma sequência obrigatória. Para expressar importância use `strong`. A ênfase de voz fica com `em`, como em “pratique *hoje*”.

## Crie um glossário

Pares de termos e explicações formam uma lista de descrições. Um termo pode ter várias definições.

```html
<dl>
  <dt>Tag</dt>
  <dd>Marca que delimita um elemento no arquivo.</dd>
  <dt>Atributo</dt>
  <dd>Informação adicional, como o idioma do documento.</dd>
</dl>
```

Espaços repetidos e quebras comuns no arquivo geralmente viram um espaço na tela. Para apresentar código com recuos, envolva `code` em `pre`. Use parágrafos separados para ideias distintas e reserve `br` para quebras que fazem parte do conteúdo, como um verso.

### Experimente e confira

Mostre ao leitor como escrever a tag de parágrafo sem criar um parágrafo de verdade. Use `<code>&lt;p&gt;</code>`. O navegador interpreta as referências de caracteres como sinais visíveis. O resultado esperado é `<p>`.
