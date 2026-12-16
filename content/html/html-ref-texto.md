Leia em voz alta “eu pedi o livro azul”. Agora dê ênfase a “eu” e depois a “azul”. A frase continua com as mesmas palavras, mas a intenção muda. Esse é o trabalho de `em`.

## Escolha a intenção

| Elementos | Quando fazem sentido |
| --- | --- |
| `p`, `br` e `wbr` | Marque um parágrafo, uma quebra obrigatória de verso ou um ponto em que uma palavra longa pode quebrar. |
| `strong` e `em` | Indique importância ou ênfase na leitura. |
| `b`, `i` e `u` | Destaque um termo, indique uma voz diferente ou marque uma anotação como um erro de grafia. |
| `mark` e `small` | Marque o resultado da busca ou uma observação secundária. |
| `s`, `del` e `ins` | Um preço que perdeu validade usa `s`. Uma revisão editorial registra o que saiu com `del` e o que entrou com `ins`. |
| `abbr` e `dfn` | Identifique uma abreviação e a primeira definição de um termo. Explique a sigla no próprio texto. |
| `sub` e `sup` | Escreva índices em fórmulas e expoentes. |
| `span` e `hr` | Use uma marcação neutra dentro da frase ou separe assuntos com uma quebra temática. |

## A fonte e o trecho citado

```html
<blockquote cite="https://example.org/diario">
  <p>Com um exemplo pequeno, consegui enxergar o problema.</p>
</blockquote>
<p>Trecho do <cite>Diário de estudos</cite>.</p>
<p>Ela resumiu a lição com um <q>agora entendi</q>.</p>
```

O atributo `cite` aponta para a fonte. O elemento `cite` identifica o título de uma obra. Deixe um link visível se quiser que a pessoa abra o material.

## Uma sessão de terminal

```html
<p>Digite <kbd>go version</kbd> e confira a saída em <samp>go version go1.27.0</samp>.</p>
<pre><code>total := minutos * dias</code></pre>
<p>A variável <var>dias</var> controla a frequência.</p>
```

`pre` preserva espaços e quebras. `code` identifica código. Combiná-los deixa claro o que é parte do programa e o que foi digitado por quem o executa.
