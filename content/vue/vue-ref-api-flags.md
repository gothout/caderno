Na distribuição `esm-bundler`, o empacotador pode substituir constantes durante o build. Isso permite remover ramos desativados por meio de tree shaking. Uma flag afeta o pacote produzido inteiro, inclusive componentes de bibliotecas que dependam do recurso.

## Opções e valores padrão

- [`__VUE_OPTIONS_API__`](https://vuejs.org/api/compile-time-flags.html#VUE_OPTIONS_API) mantém a Options API ativa por padrão. Só considere desativá-la após confirmar que o projeto e suas bibliotecas funcionam sem essas opções.
- [`__VUE_PROD_DEVTOOLS__`](https://vuejs.org/api/compile-time-flags.html#VUE_PROD_DEVTOOLS) mantém a integração de Devtools em produção desativada por padrão. Ativar inclui código extra. Restrinja o uso a um diagnóstico planejado.
- [`__VUE_PROD_HYDRATION_MISMATCH_DETAILS__`](https://vuejs.org/api/compile-time-flags.html#VUE_PROD_HYDRATION_MISMATCH_DETAILS) disponível desde o Vue 3.4, habilita detalhes de divergências de hidratação no build de produção. O padrão é desligado.
- [Configuração por ferramenta](https://vuejs.org/api/compile-time-flags.html#configuration-guides) No Vite, use `define`. O plugin de Vue já fornece os valores normais. No webpack, aplique as substituições no DefinePlugin.

## Compare uma compilação de diagnóstico

```js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  define: {
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: JSON.stringify(mode === 'diagnostico')
  }
}))
```

Em um projeto com SSR, faça uma compilação habitual e outra com `vite build --mode diagnostico`. Compare os avisos no navegador e o tamanho dos arquivos produzidos. A expressão gera o literal booleano esperado pelo empacotador.

Antes de entregar a publicação habitual, confirme que o modo de diagnóstico ficou desativado. Uma flag decidida durante o build exige gerar novamente os arquivos para mudar o comportamento. Alterar uma variável do processo Go depois da publicação não reescreve o JavaScript já entregue.
