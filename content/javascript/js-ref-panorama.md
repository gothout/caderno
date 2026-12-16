Você recebe o histórico de estudos no formato de texto usado por uma API. O objetivo é descobrir quais aulas já atingiram determinada duração. Antes de executar o exemplo, identifique onde o programa interpreta a entrada, onde decide quais itens entram no resultado e onde prepara a saída.

```js
class Historico {
  constructor(itens) {
    this.itens = itens;
  }
  buscar(criterio) {
    return this.itens.filter(criterio).map(item => item.titulo);
  }
}

function peloMenos(minimo) {
  return item => Number.isFinite(item.minutos) && item.minutos >= minimo;
}

async function consultar(origem) {
  const texto = await origem();
  const dados = JSON.parse(texto);
  if (!Array.isArray(dados)) throw new TypeError("Esperava uma lista");
  return new Historico(dados);
}

const amostra = async () => JSON.stringify([
  { titulo: "HTML", minutos: 25 },
  { titulo: "CSS", minutos: 8 },
  { titulo: "JavaScript", minutos: 25 }
]);

try {
  const historico = await consultar(amostra);
  console.log(historico.buscar(peloMenos(20)));
} catch (erro) {
  console.log(erro.message);
}
```

A função `amostra` simula a entrega de dados sem precisar de rede. Ao trocar a origem por outra função assíncrona que também devolva uma string JSON, a regra de duração continua igual.

## Ler as decisões do programa

- Uma função é um valor. `consultar` recebe uma função e a chama quando precisa dos dados.
- `peloMenos` devolve outra função, que conserva o limite informado. `filter` recebe esse critério.
- O operador `&&` impede a comparação se a duração não for um número finito.
- A classe mantém o histórico junto com a operação de busca. `map` transforma registros em títulos.
- O `await` no nível superior exige um módulo. Uma exceção na leitura chega ao `catch`.

O resultado contém HTML e JavaScript. Troque uma duração numérica pela string `"25"`. Ela deixa de entrar na busca. Para aceitar strings, acrescente uma etapa explícita de conversão e validação na entrada, antes de criar `Historico`.
