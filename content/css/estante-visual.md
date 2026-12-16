Use o índice do projeto de HTML. Seu desafio é fazer a primeira aula ficar tão fácil de localizar no telefone quanto no monitor. Comece com a busca, depois ajuste a grade e só então refine as cores.

## Aplique uma folha completa

Salve estas regras em `estilo.css`. Elas podem substituir os experimentos anteriores depois que você guardar uma cópia deles.

```css
*, *::before, *::after { box-sizing: border-box; }

:root {
  color-scheme: light;
  --papel: #fafcff;
  --tinta: #173047;
  --acao: #005c59;
  --linha: #bbcdd4;
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --papel: #142535;
    --tinta: #eff7ff;
    --acao: #77e4cf;
    --linha: #698291;
  }
}

body {
  margin: 0;
  color: var(--tinta);
  background: var(--papel);
  font: 1rem/1.6 system-ui, sans-serif;
}
main, .topo {
  width: min(100% - 2rem, 64rem);
  margin-inline: auto;
}
.topo, #filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.topo {
  padding-block: 1rem;
  justify-content: space-between;
  border-bottom: 1px solid var(--linha);
}
h1 { font-size: clamp(1.8rem, 1.2rem + 2vw, 3rem); }
h1, h2, h3 { line-height: 1.2; }
a { color: var(--acao); }
#filtros label { flex-basis: 100%; }
#filtros input { flex: 1 1 14rem; min-width: 0; }
#filtros input, #filtros button {
  font: inherit;
  padding: 0.65rem 1rem;
  border: 1px solid var(--acao);
  border-radius: 0.5rem;
}
button {
  cursor: pointer;
  color: var(--papel);
  background: var(--acao);
}
:focus-visible {
  outline: 3px solid var(--acao);
  outline-offset: 3px;
}
.grade {
  padding: 0;
  list-style: none;
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
}
article {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 1.25rem;
  border: 1px solid var(--linha);
  border-radius: 1rem;
}
article h3 { margin: 0; }
article a { margin-top: auto; }
```

## Confira o resultado

Abra a página em 320, 768 e 1280 pixels de largura. Na primeira, os cartões devem se empilhar e a busca pode quebrar linha. Na última, três aulas cabem lado a lado. Tab deve passar pelo campo, pelo botão e pelos links na mesma sequência visual.

### Experimente e confira

Acrescente uma descrição longa à primeira aula e reduza a janela. Se a descrição contiver palavras enormes, aplique `overflow-wrap: anywhere` ao artigo. Compare novamente o alinhamento dos links. A próxima trilha dará comportamento ao campo de busca.
