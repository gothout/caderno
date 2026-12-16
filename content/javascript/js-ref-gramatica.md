Considere dois campos de uma página, o título “Aula 01” e a duração “15”. Ambos chegam como texto. Preservar o zero no título faz sentido. Para somar a duração a outra aula, precisamos converter o segundo campo.

## Ler uma declaração

Em `const minutos = 15;`, `const` declara o vínculo, `minutos` é o identificador e `15` é um literal numérico usado na inicialização. Letras maiúsculas e minúsculas distinguem nomes. Use `//` para um comentário de linha e `/* ... */` para um comentário de bloco.

| Declaração | Onde o nome fica disponível | O que acontece antes da inicialização |
| --- | --- | --- |
| `const` | Bloco atual | A leitura gera `ReferenceError`. Exige valor inicial em uma declaração comum. |
| `let` | Bloco atual | A leitura também falha. Uma declaração sem valor inicia a variável com `undefined` ao ser executada. |
| `var` | Função ou escopo superior do script ou módulo | O nome já está inicializado com `undefined` antes da atribuição. |

Chama-se **hoisting** o efeito de uma declaração influenciar a execução antes da linha em que foi escrita. Para `let` e `const`, o trecho até a inicialização é a **temporal dead zone**. Mesmo `typeof` pode falhar ao consultar esse nome nesse intervalo.

## O tipo pertence ao valor

Os sete tipos primitivos são `undefined`, `null`, `boolean`, `number`, `bigint`, `string` e `symbol`. Arrays, funções e expressões regulares são objetos. Um array escrito entre colchetes é um literal. Chaves em uma expressão criam um objeto e barras podem delimitar uma expressão regular.

```js
const ficha = { titulo: "Aula 01", duracao: "15" };
const minutos = Number(ficha.duracao);
if (ficha.duracao.trim() && Number.isFinite(minutos)) {
  ficha.duracao = minutos;
}

const agenda = [ficha, { titulo: "Revisão", duracao: 5 }];
console.log(agenda[0].duracao + agenda[1].duracao);
console.log(/^Aula/.test(ficha.titulo));
```

A saída mostra `20` e `true`. A constante `ficha` continua apontando para o mesmo objeto, embora uma propriedade tenha mudado. Sem a conversão, o operador `+` juntaria os textos e produziria `"155"`.

## Verificação rápida

Por que verificar o texto antes da conversão? `Number("")` e `Number("  ")` resultam em zero. Se o seu formulário diferencia “nenhum valor” de “zero minutos”, essa informação precisa ser preservada.
