Antes de trocar uma tag, pergunte o que ela tentava fazer. Centralizar um título pede CSS. Identificar uma amostra de terminal pede um elemento que descreva a amostra.

## Atalhos para decisões comuns

| Tarefa | Comece com |
| --- | --- |
| Ir para outra página | `<a href="/livros">Livros</a>` |
| Executar uma ação | `<button type="button">Pausar</button>` |
| Identificar o conteúdo principal | `<main>` |
| Indicar o assunto | Títulos ordenados de `h1` a `h6` |
| Agrupar dados relacionados | `fieldset` e `legend` |
| Dar nome a um controle | `label` ligado pelo `for` ao `id` do campo |
| Guardar uma data legível pelo programa | `time` com `datetime` |
| Marcar código em linha | `code` com os caracteres especiais escapados |
| Apresentar uma dica opcional | `details` e `summary` |
| Indicar a conclusão de uma tarefa | `progress` |

## O que encontrar em projetos antigos

- Troque `center`, `font` e `big` por elementos semânticos com alinhamento, família e tamanho definidos em CSS.
- Para `tt`, escolha `code`, `samp` ou `kbd` conforme o significado. Para `acronym`, use `abbr`.
- Troque `strike` por `s` ou `del`. Para antigas listas `dir`, prefira `ul`.
- Refaça a estrutura de `frameset`, `frame` e `noframes` com páginas navegáveis. Se precisar incorporar um documento, avalie `iframe`.
- Evite `marquee`. Apresente o recado parado e permita controlar qualquer movimento. Revise `nobr` com cuidado para o texto não escapar da tela pequena.
- Substitua `xmp` e `plaintext` por texto escapado em `pre` e `code`. Ofereça uma alternativa visível para conteúdo que dependia de `noembed` ou `param`.
- Em anotações de pronúncia, confira a estrutura de `ruby` antes de manter os antigos `rb` e `rtc`.

## Confira depois da troca

Abra a página em largura estreita, aumente o zoom, percorra todos os controles pelo teclado e compare a ordem visual com a ordem de leitura. O [validador de HTML](https://validator.w3.org/nu/) ajuda a localizar elementos fora de lugar. Use um exemplo público sem dados pessoais para testar.
