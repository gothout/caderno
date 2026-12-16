O atributo `lang` ajuda o leitor de tela a escolher a pronúncia. Ao usar `lang="pt-BR"` no elemento raiz, os descendentes herdam o português. Marque as exceções perto do conteúdo.

```html
<p>O botão diz <span lang="en">Start learning</span>.</p>
<p>Comentário de <bdi dir="auto">ليلى</bdi> em 2026.</p>
<p lang="ja"><ruby>山<rp>(</rp><rt>やま</rt><rp>)</rp></ruby></p>
```

`bdi` isola um nome que pode vir em outra direção de escrita. O valor `auto` de `dir` usa o primeiro caractere com direção forte. Para forçar uma direção, existe `bdo` com `rtl` ou `ltr`. Em `ruby`, a leitura aparece em `rt`. Os parênteses em `rp` são uma alternativa para navegadores sem essa apresentação.

## Identificar e adaptar

| Atributos | Uso |
| --- | --- |
| `id` e `class` | Identifique um destino único e compartilhe classes de estilo. |
| `data-*` | Guarde dados específicos do componente. `data-livro-id` vira `dataset.livroId` como string. |
| `title` | Acrescente informação opcional. Não deixe uma instrução importante dependente do mouse. |
| `translate="no"` | Indique palavras que a tradução da página deve preservar, como o nome de um produto. |
| `style` | Aplique declarações específicas daquele elemento. Prefira classes para regras recorrentes. |
| `hidden` | Oculte conteúdo que não cabe no estado atual. A variante `until-found` permite revelá-lo pela busca em navegadores compatíveis. |
| `inert` | Tire uma região da interação e da navegação assistiva enquanto está indisponível. |
| `tabindex` | Com zero, inclua na ordem natural. Com menos um, permita foco por código sem criar uma parada normal do Tab. |

## Entrada de texto

`contenteditable` torna uma região editável. Com `plaintext-only`, o navegador remove a formatação ao colar em implementações compatíveis. `spellcheck`, `autocapitalize` e `autocorrect` dão pistas ao editor. Teste em um teclado de celular. O valor digitado ainda precisa ser validado.
