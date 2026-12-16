Se a duração aparece no catálogo e no painel de progresso, você pode manter a regra de formatação em uma função. Defina o que ela recebe, o que devolve e como reage a entradas inválidas.

## Separe cálculo e apresentação

```js
function percentual(lidos, total) {
  if (!Number.isFinite(total) || total <= 0) return null;
  if (!Number.isFinite(lidos) || lidos < 0 || lidos > total) return null;
  return Math.round(100 * lidos / total);
}

const exibir = valor => valor === null ? "Sem dados" : `${valor}%`;
console.log(exibir(percentual(2, 3)));
```

Os nomes entre parênteses são parâmetros. Ao chamar a função, você fornece argumentos. A instrução `return` encerra a execução atual e entrega o valor ao chamador. A função curta com seta retorna diretamente sua expressão. O exemplo arredonda o progresso e apresenta 67%.

## Mantenha memória local

```js
function criarContador() {
  let total = 0;
  return () => {
    total += 1;
    return total;
  };
}

const visitasHTML = criarContador();
const visitasCSS = criarContador();
console.log(visitasHTML(), visitasHTML(), visitasCSS());
```

Uma variável declarada dentro de uma função pertence àquele escopo. A função devolvida ainda tem acesso à variável da execução que a criou. Esse mecanismo é chamado de fechamento, ou closure. Os dois contadores são independentes e imprimem 1, 2 e 1.

### Experimente e confira

Altere o contador para aceitar um valor inicial opcional. Use `function criarContador(inicio = 0)` e inicie o total com `let total = inicio`. Ao criar um contador com 4, a primeira chamada devolve 5.
