Declare um tipo para o dado que a interface espera e verifique se a resposta externa cumpre esse formato. TypeScript acompanha o código analisado durante o desenvolvimento. A resposta HTTP chega durante a execução e pode mudar independentemente da aplicação.

## Valide na entrada

```ts
export interface Livro {
  id: number
  titulo: string
}

export function ehLivro(valor: unknown): valor is Livro {
  return typeof valor === 'object' && valor !== null &&
    'id' in valor && typeof valor.id === 'number' &&
    'titulo' in valor && typeof valor.titulo === 'string'
}

export async function carregar(id: number): Promise<Livro> {
  const resposta = await fetch('/api/livros/' + id)
  if (!resposta.ok) throw new Error('Falha na consulta')
  const dado: unknown = await resposta.json()
  if (!ehLivro(dado)) throw new Error('Formato de livro inválido')
  return dado
}
```

Teste com uma resposta que contém `id` como string. O código interrompe a leitura antes de entregar o objeto ao restante da tela. Uma afirmação como `dado as Livro` sozinha apenas muda o entendimento do compilador.

## Verifique também os arquivos Vue

Ative TypeScript ao criar o projeto. Use `<script setup lang="ts">` e a extensão Vue - Official. O comando `vue-tsc --noEmit` verifica tipos sem gerar a saída JavaScript. No projeto criado pelo assistente, confira o script de tipos já presente em `package.json`.

Com `strict` ativo, trate valores ausentes antes de acessar suas propriedades. Para listas que preservam o tipo do item recebido, um [componente genérico](https://vuejs.org/guide/typescript/overview.html#generic-components) pode relacionar a prop de entrada ao payload que sai pelo evento.
