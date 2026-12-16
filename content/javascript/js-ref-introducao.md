Uma aluna quer calcular o tempo de uma trilha no celular. O mesmo cálculo precisa aparecer num relatório gerado pelo servidor. Podemos escrever uma função em JavaScript e usá-la nos dois lugares. A leitura do formulário e a gravação de um arquivo dependem do ambiente em que essa função roda.

## Quem faz o quê

**ECMAScript** é o padrão que descreve a sintaxe, os tipos, os objetos e as regras de execução da linguagem. Um **engine**, como V8 ou SpiderMonkey, implementa essas regras. O **host**, como o navegador ou o Node.js, integra o motor a outros recursos. No navegador, `document` permite consultar a página. No Node.js, o módulo `node:fs` dá acesso a arquivos.

JavaScript e Java são linguagens diferentes. Você pode aprender JavaScript diretamente. Para esta parte do guia, basta saber abrir o navegador e editar um arquivo de texto.

## Um primeiro experimento

Abra as ferramentas de desenvolvimento e escolha Console. Em muitos navegadores, Shift e Enter criam uma nova linha sem executar o trecho. Para guardar o exemplo, salve-o em `trilha.mjs` e execute `node trilha.mjs` em um terminal com Node.js instalado.

```js
function duracao(minutos) {
  let total = 0;
  for (const parte of minutos) total += parte;
  return total;
}

const aulas = [12, 7, 11];
console.log(duracao(aulas));
console.log(typeof document);
```

A primeira saída é `30`. A segunda costuma ser `"object"` no navegador e `"undefined"` no Node.js. O operador `typeof` permite perguntar o tipo de um nome global que talvez não exista.

## Como usar a documentação

Siga o [guia](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) para conhecer uma ideia, abra a [referência](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference) quando precisar da assinatura de um método e consulte o [padrão ECMAScript](https://tc39.es/ecma262/) para resolver dúvidas sobre as regras exatas.

Experimente passar uma lista vazia para `duracao`. O resultado continua definido porque o total começa em zero e o laço pode executar zero vezes.
