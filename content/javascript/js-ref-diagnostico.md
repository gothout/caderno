O texto exato de uma exceção pode variar entre motores e versões. Registre a classe do erro, o arquivo, a linha e uma entrada que reproduza a falha. Na pilha de chamadas, procure a primeira função da aplicação que recebeu um valor diferente do esperado.

```js
function lerLista(texto) {
  const dados = JSON.parse(texto);
  if (!Array.isArray(dados)) {
    throw new TypeError("A resposta precisa ser um array");
  }
  return dados.map(item => item.titulo);
}

for (const texto of ['[{"titulo":"Go"}]', "{}", "[1,]"]) {
  try {
    console.log(lerLista(texto));
  } catch (erro) {
    console.log(erro.name, erro.message);
  }
}
```

A primeira entrada produz uma lista de títulos. A segunda é JSON válido com estrutura incompatível. A terceira nem chega à validação do array porque tem uma vírgula final. Cada falha exige uma correção em uma etapa diferente.

## Diagnóstico por sintoma

| Sintoma ou mensagem | Primeira verificação |
| --- | --- |
| [Nome não definido](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Not_defined) | Procure diferença de grafia, import ausente ou variável fora do escopo. |
| [Acesso antes da inicialização](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Cant_access_lexical_declaration_before_init) | Siga a ordem de execução, inclusive entre módulos que importam uns aos outros. |
| [Falha em JSON.parse](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/JSON_bad_parse) | Confira o corpo recebido, as aspas duplas e a presença de uma vírgula final. |
| [Comprimento de array inválido](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Invalid_array_length) | Teste se o tamanho calculado é inteiro, não negativo e está dentro da capacidade permitida. |
| [Data inválida](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Invalid_date) | Consulte `Number.isNaN(data.getTime())` antes de chamar `toISOString`. |
| [Recursão excessiva](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Too_much_recursion) | Confira o caso básico e se cada chamada se aproxima dele. |
| [Uso de await em contexto inválido](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Bad_await) | Verifique se a função é `async` ou se o trecho está no nível superior de um módulo. |
| [Todas as Promises rejeitadas](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Promise_any_all_rejected) | Examine `erro.errors` e registre o motivo de cada tentativa. |

Erros de sintaxe no próprio arquivo impedem sua execução. Um `try` dentro dele não consegue corrigir uma análise que falhou antes de o programa começar. Já a interpretação de uma string por `JSON.parse` acontece durante a execução e pode ser tratada localmente.
