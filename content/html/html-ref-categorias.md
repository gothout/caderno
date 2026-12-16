Cada elemento tem um modelo de conteúdo que define o que ele aceita. A mesma tag pode pertencer a mais de uma categoria. Um link com destino, por exemplo, serve tanto como parte de uma frase quanto como controle interativo.

## Categorias que orientam o encaixe

| Categoria | Como reconhecê-la |
| --- | --- |
| Metadata | Configura o documento. Exemplos são `title`, `meta` e `link`. |
| Flow | Conjunto amplo que compõe o corpo da página, como `div`, listas e parágrafos. |
| Sectioning | Delimita uma região temática com `article`, `section`, `nav` ou `aside`. |
| Heading | Títulos de `h1` a `h6` e seus agrupamentos com `hgroup`. |
| Phrasing | Texto e elementos que cabem em uma frase, como `em` e `span`. |
| Embedded | Traz outro recurso, como uma imagem, vídeo ou documento incorporado. |
| Interactive | Recebe ações, como `button`, um link com destino ou um campo de texto. |
| Palpable | Contribui com conteúdo perceptível para a pessoa que navega. |
| Script-supporting | Permite incluir `script` e `template` em pontos específicos. |

## O que o parser corrige

```html
<p>Escolha um tópico <div>Go</div> para revisar.</p>
```

O início da div encerra o parágrafo. O texto restante pode ficar solto, e a tag final pode até criar um parágrafo vazio. Se o tópico faz parte da frase, use um `span`. Alterar o `display` no CSS muda a aparência, mas o modelo de conteúdo continua o mesmo.

## O caso dos links

O modelo de `a` é transparente. Ele permite agrupar vários elementos que já poderiam aparecer no contexto do link, como um título e uma descrição de cartão. Ainda existem restrições. Deixe botões, outros links e descendentes com `tabindex` fora desse link para não criar duas ações disputando o mesmo clique.
