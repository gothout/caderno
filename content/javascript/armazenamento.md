Uma recarga apaga o estado que seu programa guardava apenas em variáveis. O armazenamento local permite lembrar uma lista pequena de identificadores no mesmo navegador e na mesma origem.

## Converta dados para texto e de volta

```js
const chave = "estante:feitas:v1";

function carregar() {
  try {
    const dados = JSON.parse(localStorage.getItem(chave) ?? "[]");
    if (!Array.isArray(dados)) return [];
    return dados.filter(id => typeof id === "string");
  } catch {
    return [];
  }
}

function salvar(ids) {
  try {
    localStorage.setItem(chave, JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

const feitas = new Set(carregar());
feitas.add("html");
console.log(salvar([...feitas]));
```

O armazenamento trabalha com strings. `JSON.stringify` transforma o array em texto e `JSON.parse` faz o caminho inverso. Um conjunto, chamado `Set`, mantém cada identificador apenas uma vez. A expansão entre colchetes volta ao formato de array antes da gravação.

## Planeje as falhas

O espaço pode acabar ou o navegador pode limitar a gravação. A leitura também pode encontrar dados antigos em um formato diferente. O tratamento de exceções permite continuar em memória. Mostre uma mensagem ao aluno se o salvamento falhar. Essa persistência é local e pode sumir quando os dados do site forem limpos. Evite guardar credenciais e dados sigilosos ali.

### Experimente e confira

Recarregue duas vezes e inspecione a chave na aba de armazenamento do navegador. Ela deve conter apenas um “html”. Para desfazer a conclusão, use `feitas.delete("html")` e depois `salvar([...feitas])`. Recarregue sem o trecho que adiciona a aula e confirme o resultado.
