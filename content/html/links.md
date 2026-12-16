Imagine que alguém envia a você um endereço que abre diretamente a parte de exercícios de uma aula. Para isso, o link precisa de um destino específico e a seção precisa de um identificador estável.

## Construa endereços

Crie o arquivo `aulas/html.html` dentro da pasta da estante. No índice, use os seguintes destinos.

```html
<nav aria-label="Estudo">
  <a href="./aulas/html.html">Ler sobre HTML</a>
  <a href="./aulas/html.html#pratica">Fazer o exercício</a>
  <a href="https://go.dev/doc/">Documentação do Go</a>
</nav>
```

Um caminho relativo começa na pasta do documento atual, salvo quando existe uma base explícita. O fragmento depois de `#` identifica um destino dentro da página. O endereço completo inclui o protocolo e o nome do servidor.

Em `aulas/html.html`, coloque no corpo da página um destino e um caminho de volta.

```html
<h2 id="pratica">Exercício</h2>
<p>Escreva três links com destinos diferentes.</p>
<a href="../index.html">Voltar à estante</a>
```

Cada `id` deve ser único no documento. O trecho `../` sobe uma pasta. Um caminho que começa com `/` parte da raiz do site e pode quebrar ao publicar a aplicação em uma subpasta.

## Descreva a ação

Leia o texto de cada link fora do contexto. “Fazer o exercício de HTML” continua útil nessa situação. Links permitem navegar, copiar o destino e abrir em outra aba com recursos do navegador. Para executar uma ação local, como pausar o áudio, escolha um botão.

### Experimente e confira

Adicione à aula um link para outra seção da mesma página chamada `resumo`. Uma solução é `<a href="#resumo">Revisar os conceitos</a>` junto de `<h2 id="resumo">Resumo</h2>`. Pressione Tab até chegar ao link e Enter para ativá-lo. Confira o fragmento na barra de endereço.
