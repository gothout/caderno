Você já tem uma busca que envia um termo e uma lista de aulas. JavaScript vai conectar as duas partes. Para começar, faça o navegador executar uma instrução, observar um valor e mostrar um resultado.

## Prepare seu ambiente

Na pasta da estante, crie `aulas.js` e inclua este elemento no `head` do índice.

```html
<script type="module" src="./aulas.js"></script>
```

Sirva a pasta por HTTP. Com Python 3 instalado, entre nela pelo terminal e rode `python3 -m http.server 8080 --bind 127.0.0.1`. Abra `http://127.0.0.1:8080` no navegador. Escreva no arquivo JavaScript o programa abaixo e recarregue.

```js
const minutos = 15;
const dias = 5;
const total = minutos * dias;
console.log("Minutos por semana", total);
```

Abra o console nas ferramentas de desenvolvimento. Você deve ver o número 75. As três primeiras instruções vinculam nomes a valores. A última chama uma função que mostra os argumentos no console.

## Investigue um erro

Troque `dias` por `dia` apenas na multiplicação. O navegador mostra um erro de referência e interrompe essa execução. Clique no número da linha, encontre a diferença e restaure o nome. Na aba de fontes, clique ao lado da multiplicação para colocar um ponto de parada. Recarregue e observe os valores antes de avançar uma instrução.

### Experimente e confira

Transforme a duração semanal em horas. Acrescente `console.log(total / 60)`. O console deve mostrar 1.25, equivalente a uma hora e quinze minutos. Para recomeçar os próximos exemplos, substitua o conteúdo de `aulas.js` e recarregue a página.
