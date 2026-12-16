Você encontrou uma chamada a `substr` em um projeto anterior. Trocar o nome por `slice` parece simples, mas o segundo argumento muda de significado. Comece reproduzindo entradas reais, inclusive limites e casos vazios.

```js
function trecho(texto, inicio, quantidade) {
  const posicao = inicio < 0 ? Math.max(0, texto.length + inicio) : inicio;
  return texto.slice(posicao, posicao + Math.max(0, quantidade));
}

for (const [inicio, n] of [[1, 3], [-3, 2], [8, 4], [2, 0]]) {
  console.log(inicio, n, trecho("JavaScript", inicio, n));
}
```

O exemplo considera índices inteiros e uma quantidade fornecida. Em `substr`, o segundo número representa o comprimento. Em `slice`, representa o índice final exclusivo. Calcular o ponto inicial antes de somar a quantidade preserva a intenção para os casos negativos mostrados.

## Consultar uma migração

| Recurso encontrado | Alternativa a avaliar |
| --- | --- |
| `String.prototype.substr` | Use `slice` com o fim calculado ou `substring` quando as regras para índices negativos forem compatíveis. |
| `String.prototype.bold`, `link`, `fontcolor` e outros geradores de HTML | Crie os elementos com a API do DOM e preencha o texto por `textContent`. |
| `Date.getYear` e `Date.setYear` em instâncias antigas | Use `getFullYear` e `setFullYear`, verificando as regras para anos anteriores a 2000. |
| `__proto__` e antigos métodos de getter ou setter | Use `Object.getPrototypeOf`, `Object.create` e `Object.defineProperty`. |
| `arguments.callee` e inspeção de `caller` | Dê nome à função recursiva e passe os dados necessários explicitamente. |
| `RegExp.prototype.compile` e propriedades de captura globais | Crie uma nova expressão e mantenha o resultado de `exec` ou `match` em uma variável local. |
| `escape` e `unescape` | Escolha os métodos de URI apropriados depois de identificar o formato esperado pelo sistema antigo. |
| `with` e formas antigas de iteração | Declare variáveis locais, use destructuring ou prefira `for...of` sobre iterables. |

**Deprecated** indica um recurso desaconselhado que ainda pode existir por compatibilidade. **Obsolete** indica recurso histórico que pode ter sido removido. Ao migrar, compare os resultados dos testes nos ambientes que ainda precisam ler os dados antigos.
