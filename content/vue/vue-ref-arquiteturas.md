Escolha o modelo de entrega a partir da primeira visita e das próximas interações. Uma página de política editorial muda raramente. Um editor de notas mantém o cursor, rascunhos e ações enquanto a pessoa trabalha. Esses fluxos podem coexistir no mesmo produto.

## Comece com uma área independente

Uma página servida pelo Go pode reservar uma área para um calculador de tempo. O servidor preenche `data-paginas` com o número de páginas e a entrada JavaScript monta apenas esse recurso.

```js
import { createApp } from 'vue'
import Calculadora from './Calculadora.vue'

for (const destino of document.querySelectorAll('[data-paginas]')) {
  const paginas = Number(destino.dataset.paginas)
  if (Number.isInteger(paginas) && paginas >= 0) {
    createApp(Calculadora, { paginas }).mount(destino)
  }
}
```

Cada instância possui estado próprio. Se o mesmo controle precisa funcionar em projetos com tecnologias diferentes, empacotá-lo como Web Component permite oferecer uma tag HTML com eventos e propriedades.

## Planeje a navegação e o primeiro HTML

Uma SPA mantém a aplicação ativa entre páginas e busca dados conforme a navegação. Com Inertia, o servidor pode continuar definindo as rotas e os dados que alimentam cada página Vue. Em SSR, a aplicação gera HTML para a requisição e hidrata no navegador. Em SSG, esse HTML é criado antecipadamente durante a publicação.

Compare o custo de hospedar um processo de renderização, a frequência das atualizações públicas e a quantidade de interação. As [formas de uso do Vue](https://vuejs.org/guide/extras/ways-of-using-vue.html#fullstack-ssr) atendem necessidades diferentes. Faça a escolha por área antes de redesenhar todo o sistema.
