Separe as duas medidas. Um pacote grande pode atrasar a primeira visita. Uma lista que recalcula centenas de cartões a cada tecla pode travar a interação mesmo depois de tudo carregado. Grave uma linha de base no mesmo dispositivo e repita o cenário após cada alteração.

## Observe o custo de uma mudança

Imagine uma lista com um item selecionado. Passar o ID selecionado a todas as linhas muda uma prop de todos os filhos. Calcular a condição no pai mantém o valor estável para a maioria.

```html
<LinhaLivro
  v-for="livro in livros"
  :key="livro.id"
  :livro="livro"
  :ativo="livro.id === selecionado"
/>
```

Alterne entre dois livros com Vue Devtools aberto. Quando os objetos também conservam a identidade, apenas as duas linhas afetadas precisam receber uma prop diferente. Recriar cada objeto durante o filtro pode anular essa vantagem.

## Escolha uma intervenção por vez

Na primeira visita, examine tamanho dos módulos, fontes e imagens. Adie funcionalidades raras com importação dinâmica. Para páginas públicas de leitura, avalie HTML pré-renderizado. Registre o tempo até o conteúdo principal ficar visível e a resposta à interação.

Para listas muito longas, a virtualização mantém no DOM a região visível e alguma margem. Para estruturas grandes tratadas como imutáveis, `shallowRef` pode reduzir a observação profunda. `v-once` fixa uma região e `v-memo` depende de uma lista completa de entradas. Só aplique essas [otimizações de atualização](https://vuejs.org/guide/best-practices/performance.html#update-optimizations) depois de medir e validar que a tela permanece correta.
