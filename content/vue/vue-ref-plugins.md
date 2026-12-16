Um plugin reúne configurações que pertencem a uma aplicação. `app.use` chama a função de instalação e entrega a aplicação e as opções fornecidas. Um plugin pode registrar componentes, diretivas e dependências compartilhadas.

## Forneça uma política de formatação

Uma biblioteca atende leitores de países diferentes. Declare em `datas.js` uma chave e um plugin que prepara o formatador uma única vez por instalação.

```js
export const chaveData = Symbol('data')

export const datas = {
  install(app, { idioma, fuso }) {
    const formato = new Intl.DateTimeFormat(idioma, {
      dateStyle: 'long',
      timeZone: fuso
    })
    app.provide(chaveData, data => formato.format(data))
  }
}
```

Na entrada do projeto, antes de `mount`, importe o plugin e chame `app.use(datas, { idioma: 'pt-BR', fuso: 'America/Sao_Paulo' })`. Em um componente descendente, importe a chave e consulte a dependência.

```js
import { inject } from 'vue'
import { chaveData } from './datas.js'
const formatar = inject(chaveData)
if (!formatar) throw new Error('Instale o plugin de datas')
const entrega = formatar(new Date('2026-07-20T12:00:00Z'))
```

## Confira o isolamento

Monte duas aplicações em elementos diferentes e escolha idiomas distintos. A mesma data ganha formatos diferentes sem alterar uma variável compartilhada. Instalar novamente o mesmo objeto de plugin na mesma aplicação não executa uma nova configuração. Para uma preferência alterável em execução, forneça uma ref. Veja as [formas de instalar plugins](https://vuejs.org/guide/reusability/plugins.html#writing-a-plugin) antes de acrescentar propriedades globais à instância.
