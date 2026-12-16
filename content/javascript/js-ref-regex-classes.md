Uma lista de autores contém Ana, João e Érica. A faixa `[A-Za-z]` cobre apenas as letras latinas sem acento da tabela ASCII. Para trabalhar com nomes escritos em diferentes alfabetos, podemos consultar as propriedades definidas pelo Unicode.

## O que cabe em uma posição

```js
const autores = ["Ana", "João", "Érica", "Luís-Álvaro", "Aula 42"];
const palavra = /^[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*$/u;

for (const nome of autores) {
  console.log(nome, /^[A-Za-z]+$/.test(nome), palavra.test(nome));
}
```

O primeiro padrão só aceita Ana. O segundo aceita todos os exemplos, exceto `Aula 42`. A propriedade `\p{L}` identifica uma letra e `\p{M}` inclui marcas como um acento combinado. O exemplo ilustra uma regra de exercício. Nomes reais também podem conter espaços, apóstrofos e outras convenções.

| Classe | O que encontra |
| --- | --- |
| `[abc]` ou `[a-c]` | Uma das letras do conjunto ou da faixa. |
| `[^0-9]` | Um caractere fora da faixa indicada. Dentro dos colchetes, o acento circunflexo inicial nega o conjunto. |
| `\d`, `\D` | Um dígito de zero a nove ou um caractere fora dessa faixa. |
| `\s`, `\S` | Um espaço em branco, incluindo quebras de linha, ou seu complemento. |
| `\w`, `\W` | Em geral, letras ASCII, dígitos e sublinhado, ou seu complemento. |
| `\p{Number}`, `\P{Number}` | Um número conforme a classificação Unicode ou um caractere de outra categoria. Exige `u` ou `v`. |

Na sintaxe com `v`, a interseção `&&` exige participação em dois conjuntos. A subtração `--` retira um subconjunto. Por exemplo, `[\p{Letter}&&\p{ASCII}]` limita a escolha às letras ASCII.

**Experimente** trocar `João` por uma versão com o til separado, usando `"Joa\u0303o"`. A classe com marcas continua reconhecendo o nome.
