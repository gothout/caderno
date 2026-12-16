A página já tem uma lista com links e um formulário de busca. Vamos preservar essa estrutura e usar JavaScript para filtrar as aulas, compartilhar a consulta pela URL e lembrar as conclusões depois de recarregar.

## Ligue as peças

Use o índice do projeto de HTML, a folha de CSS e o módulo `busca.mjs`. Confira se o documento carrega `<script type="module" src="./aulas.js"></script>`. Coloque o código a seguir em `aulas.js`.

```js
import { filtrar } from "./busca.mjs";

const campo = document.querySelector("#termo");
const formulario = document.querySelector("#filtros");
const aviso = document.querySelector("#aviso");
const chave = "estante:feitas:v1";
const aulas = [...document.querySelectorAll("#aulas > li")].map(item => ({
  item,
  id: item.querySelector("a").getAttribute("href"),
  titulo: item.querySelector("h3").textContent
}));

const feitas = new Set();
try {
  const ids = JSON.parse(localStorage.getItem(chave) ?? "[]");
  if (Array.isArray(ids)) {
    for (const id of ids) if (typeof id === "string") feitas.add(id);
  }
} catch {
  aviso.textContent = "Não foi possível recuperar o progresso.";
}

for (const aula of aulas) {
  const rotulo = document.createElement("label");
  const caixa = document.createElement("input");
  caixa.type = "checkbox";
  caixa.checked = feitas.has(aula.id);
  rotulo.append(caixa, " Concluí " + aula.titulo);
  aula.item.querySelector("article").append(rotulo);

  caixa.addEventListener("change", () => {
    if (caixa.checked) feitas.add(aula.id);
    else feitas.delete(aula.id);
    try {
      localStorage.setItem(chave, JSON.stringify([...feitas]));
      aviso.textContent = "Progresso salvo.";
    } catch {
      aviso.textContent = "Progresso mantido apenas nesta página.";
    }
  });
}

function aplicar() {
  const visiveis = new Set(filtrar(aulas, campo.value));
  for (const aula of aulas) aula.item.hidden = !visiveis.has(aula);
  aviso.textContent = visiveis.size
    ? visiveis.size + " aula(s) encontrada(s)"
    : "Nenhuma aula encontrada.";
}

campo.value = new URL(location.href).searchParams.get("q") ?? "";
formulario.addEventListener("submit", evento => {
  evento.preventDefault();
  const url = new URL(location.href);
  const termo = campo.value.trim();
  if (termo) url.searchParams.set("q", termo);
  else url.searchParams.delete("q");
  history.replaceState(null, "", url);
  aplicar();
});
aplicar();
```

A lista vem do próprio HTML. Cada link identifica uma aula. O filtro retorna os mesmos objetos em outra coleção e `Set.has` permite verificar rapidamente se cada um continua visível. A alteração da URL troca a entrada atual do histórico. O prefixo `#filtros` nas regras da folha de estilos limita o visual dos campos de busca ao formulário.

## Faça um teste completo

Marque HTML, procure CSS e recarregue. A consulta deve permanecer. Limpe o campo e envie de novo. HTML deve reaparecer marcado. Tente um assunto inexistente e confira o aviso. Se renomear o arquivo de uma aula, lembre que o endereço usado como identificador também muda.

### Experimente e confira

Inclua na contagem o total de aulas concluídas do catálogo inteiro. No fim de `aplicar`, calcule `const total = aulas.filter(a => feitas.has(a.id)).length` e acrescente `aviso.textContent += " · Concluídas " + total`. Chame `aplicar()` também após uma gravação bem-sucedida. A próxima trilha simplifica essa sincronização com o estado reativo do Vue.
