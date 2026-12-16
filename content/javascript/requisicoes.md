A lista de aulas hoje mora em um arquivo do projeto. Amanhã poderá vir de uma rota do Laravel Go. Quando os dois devolvem o mesmo formato de dados, o navegador consegue usar a mesma lógica de leitura.

## Defina o formato

Salve este array em `aulas.json` na pasta do índice. Em JSON, chaves e textos usam aspas duplas. Evite vírgulas depois do último item.

```json
[
  { "id": "html", "titulo": "HTML e estrutura", "minutos": 15 },
  { "id": "css", "titulo": "CSS e leitura", "minutos": 20 }
]
```

No módulo `aulas.js`, consulte o arquivo pelo servidor local. O método padrão de `fetch` é GET.

```js
async function lerAulas(url) {
  const resposta = await fetch(url, {
    headers: { Accept: "application/json" }
  });
  if (!resposta.ok) throw new Error("HTTP " + resposta.status);

  const dados = await resposta.json();
  if (!Array.isArray(dados) || !dados.every(a => typeof a?.titulo === "string")) {
    throw new Error("Catálogo inválido");
  }
  return dados;
}

try {
  const aulas = await lerAulas("./aulas.json");
  console.table(aulas);
} catch (erro) {
  document.querySelector("#aviso").textContent = "Falha ao obter aulas.";
  console.error(erro);
}
```

Um erro HTTP, como 404, ainda entrega uma resposta. Por isso verificamos `ok` antes de interpretar o corpo. A leitura de JSON é outra operação assíncrona. Mesmo um JSON bem formado precisa corresponder ao formato que a interface espera.

### Experimente e confira

Troque o endereço por um arquivo inexistente. Depois restaure o caminho e coloque `{}` no JSON. O primeiro caso deve mostrar um erro HTTP no console. O segundo passa na transferência, mas falha na verificação do catálogo. Restaure o array ao terminar.
