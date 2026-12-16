A estante recebe preferências guardadas no navegador. Uma pessoa pode ter deixado o campo de tema em branco. Outra pode ter uma versão antiga dos dados, com um formato diferente. Um desvio condicional resolve o primeiro caso. No segundo, a leitura pode lançar uma exceção.

## Escolher o caminho

Um bloco entre chaves agrupa várias instruções. Em `if` e `else`, a condição passa pela conversão para booleano. Valores como zero e texto vazio se tornam falsos, enquanto arrays e objetos vazios se tornam verdadeiros.

Use `switch` para comparar um valor com vários casos por igualdade estrita. A execução continua no caso seguinte se não houver `break`, `return` ou outra interrupção. Agrupar dois casos pode ser intencional.

```js
function lerTema(texto) {
  if (texto === null) return "sistema";
  const dados = JSON.parse(texto);
  switch (dados?.tema) {
    case "claro":
    case "escuro":
      return dados.tema;
    default:
      throw new RangeError("Tema desconhecido");
  }
}

for (const entrada of [null, '{"tema":"claro"}', "incompleto", "{}"]) {
  try {
    console.log(lerTema(entrada));
  } catch (erro) {
    if (!(erro instanceof SyntaxError || erro instanceof RangeError)) {
      throw erro;
    }
    console.log(erro.name, "Usando o tema do sistema");
  } finally {
    console.log("Leitura encerrada");
  }
}
```

## Seguir uma exceção

`JSON.parse` lança `SyntaxError` quando a entrada não é JSON. A função usa `throw` para lançar `RangeError` quando o tema não pertence às opções disponíveis. O `catch` reconhece os dois problemas e relança os demais para que uma falha de programação continue visível.

Um objeto `Error` traz informações como `name` e `message`. Ao acrescentar contexto, use `new Error("Falha ao ler preferências", { cause: erro })` para preservar a causa.

O bloco `finally` roda ao sair da tentativa, mesmo após um erro. Evite retornar dentro dele, pois isso pode substituir um retorno ou esconder uma exceção.

**Experimente** acrescentar `'{"tema":"escuro"}'`. A leitura deve registrar `escuro` e depois a mesma mensagem de encerramento.
