Se o aluno pressiona Enter dentro da busca, espera o mesmo resultado de clicar no botão. Ouça o evento de envio do formulário para cobrir os dois caminhos.

## Capture o envio

Mantenha a função `mostrar` da aula anterior e acrescente o código abaixo. O objeto do evento identifica o que aconteceu e permite controlar a ação padrão.

```js
const formulario = document.querySelector("#filtros");
const titulos = ["Estrutura", "Grade", "Eventos"];

formulario.addEventListener("submit", evento => {
  evento.preventDefault();
  const dados = new FormData(formulario);
  const termo = String(dados.get("q") ?? "").trim().toLowerCase();
  mostrar(titulos.filter(titulo => titulo.toLowerCase().includes(termo)));
});
```

O método `preventDefault` impede a navegação do formulário nesta execução. Os nomes dos campos determinam as chaves de `FormData`. Como toda string contém a string vazia, remover o termo retorna todos os títulos.

## Escute em um ancestral

Quando vários botões são recriados em uma lista, você pode observar o clique na própria lista. A propagação leva o evento do alvo aos ancestrais.

```js
lista.addEventListener("click", evento => {
  const botao = evento.target.closest("button[data-id]");
  if (!botao || !lista.contains(botao)) return;
  console.log("Aula escolhida", botao.dataset.id);
});
```

O método `closest` encontra o botão mesmo que a pessoa toque em um ícone dentro dele. O alvo original está em `target`. O objeto em que você registrou o ouvinte está em `currentTarget` durante a chamada.

### Experimente e confira

Na função que monta cada item, antes do retorno, crie um botão com `document.createElement("button")`. Defina `botao.type = "button"`, `botao.dataset.id = titulo` e `botao.textContent = "Escolher"`. Execute `item.append(botao)` e filtre a lista duas vezes. O clique deve continuar mostrando o título correto no console.
