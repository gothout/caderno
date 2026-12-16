Um endereço relativo depende da URL base. Em `https://example.org/curso/go/`, o link `testes` leva a `/curso/go/testes`. Se tirar a última barra de `go/`, o caminho passa a ser `/curso/testes`. O navegador substitui o último segmento.

## Escolha o caminho

```html
<a href="#referencias">Consultar referências</a>
<a href="../css/">Subir um nível e entrar em CSS</a>
<a href="/ajuda">Ajuda a partir da raiz do site</a>
<a href="./aula.mp3" download="minha-aula.mp3">Baixar aula em MP3</a>
<a href="https://go.dev/" target="_blank" rel="noopener">Go (nova aba)</a>
```

Em sites publicados em uma subpasta, a barra inicial aponta para a raiz do domínio. Para conferir o resultado antes de testar o link, abra o console e use `new URL("../css/", document.baseURI).href`.

O atributo `download` sugere um nome para o arquivo. Para recursos de outra origem, procure oferecer uma resposta com o cabeçalho de download apropriado. Informe formato e tamanho quando o arquivo for grande. Se o clique executa uma ação local, como pausar o áudio, use um botão.

## Relações entre documentos

```html
<link rel="canonical" href="https://example.org/curso/go/">
<link rel="alternate" hreflang="en" href="/en/course/go/">
<link rel="preload" as="font" href="/texto.woff2" type="font/woff2" crossorigin>
```

Dentro de `head`, use `link` para relacionar documentos ou solicitar recursos. `canonical` indica a versão preferencial. `alternate` pode apontar para outro idioma. Use `preload` só para um recurso necessário cedo. O tipo e o modo de acesso precisam combinar com a requisição que usará o arquivo. Confira na aba Network se o navegador evitou baixar a fonte duas vezes.
