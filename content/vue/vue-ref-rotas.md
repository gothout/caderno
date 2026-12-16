Ao clicar em um `RouterLink`, o roteador pode trocar o componente sem pedir outro documento. Ao abrir o mesmo endereço diretamente, o servidor recebe uma requisição HTTP. A configuração dos dois lados precisa concordar sobre quem entrega cada caminho.

## Defina as páginas da aplicação

Em uma SPA com `vue-router` instalado, crie `router.js`. O catálogo faz parte do carregamento inicial e a ficha tem um módulo separado.

```js
import { createRouter, createWebHistory } from 'vue-router'
import Catalogo from './Catalogo.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: Catalogo },
    {
      path: '/livros/:id',
      name: 'ficha',
      component: () => import('./Ficha.vue'),
      props: true
    }
  ]
})
```

No ponto de entrada, importe `router` e registre `app.use(router)` antes de montar. Em `App.vue`, reserve a saída com `<RouterView />`. No catálogo, use `<RouterLink :to="{ name: 'ficha', params: { id: 7 } }">Ver ficha</RouterLink>`. O parâmetro da URL chega à ficha como string. Observe mudanças da prop se a mesma instância servir a livros diferentes.

## Faça o teste do link compartilhado

Abra `/livros/7` em outra aba. Com histórico HTML5, o servidor precisa servir o documento da SPA para rotas de página válidas, preservando arquivos estáticos e erros da API. Com histórico por hash, o trecho após `#` fica no navegador.

Se o Inertia já coordena as páginas por rotas do Laravel Go, mantenha essa navegação coerente. Reserve o [Vue Router](https://router.vuejs.org/guide/) para fluxos em que o cliente assume essa responsabilidade.
