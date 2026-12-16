Quando o aluno escreve “go”, duas buscas podem sair em sequência. Se a busca de “g” chegar por último, ela pode sobrescrever a resposta correta. Controle tanto a frequência das consultas quanto a ordem em que seus resultados são aceitos.

## Espere uma pausa na digitação

O exemplo usa uma rota hipotética que lê o parâmetro `q` e devolve um array. Enquanto você não tiver essa rota, substitua o endereço por `./aulas.json` para observar o cancelamento com um arquivo local, sem filtro no servidor.

```js
const campo = document.querySelector("#termo");
const aviso = document.querySelector("#aviso");
let timer;
let atual;
let versao = 0;

campo.addEventListener("input", () => {
  clearTimeout(timer);
  atual?.abort();
  const pedido = ++versao;
  const query = new URLSearchParams({ q: campo.value.trim() });
  aviso.textContent = "Buscando…";

  timer = setTimeout(async () => {
    const controle = new AbortController();
    atual = controle;
    try {
      const res = await fetch("/api/aulas?" + query, { signal: controle.signal });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const dados = await res.json();
      if (!Array.isArray(dados)) throw new Error("Formato inesperado");
      if (pedido === versao) aviso.textContent = dados.length + " aula(s)";
    } catch (erro) {
      if (pedido === versao && erro.name !== "AbortError") {
        aviso.textContent = "A busca falhou. Tente novamente.";
      }
    }
  }, 300);
});
```

Cada mudança cancela o temporizador anterior e pede a interrupção da transferência em andamento. O número do pedido impede que uma resposta antiga atualize a tela. O cancelamento no navegador não garante que o servidor já tenha parado de trabalhar.

### Experimente e confira

Na aba Rede, simule uma conexão lenta. Digite três letras rapidamente. Deve sair uma consulta após a pausa. Em seguida, digite outra letra enquanto essa consulta está em andamento. A anterior pode aparecer cancelada e apenas a mais recente pode alterar a contagem.
