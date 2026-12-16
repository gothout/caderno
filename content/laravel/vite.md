<a name="introduction"></a>
## Por que usar o Vite?

O navegador precisa de JavaScript e CSS prontos para executar. O Vite transforma os arquivos de desenvolvimento e atualiza a página enquanto você trabalha. Na publicação, ele gera arquivos com nomes que mudam quando o conteúdo muda. Assim, o navegador pode reutilizar uma versão em cache até aparecer a próxima.

<a name="running-vite"></a>
## Executar em desenvolvimento e em produção

Rode `npm run dev` para iniciar os processos da aplicação e acompanhar mudanças em `resources`. Para executar só o Vite, use `npm run dev:vite`. Antes da publicação, faça o build e inclua `public/build` na entrega. Fora do modo de depuração, reinicie a aplicação para ler o novo manifesto.

```shell
npm run build
```

<a name="loading-your-scripts-and-styles"></a>
## Pontos de entrada

Em `vite.config.ts`, indique em `input` os arquivos que a página carrega diretamente. Esses arquivos importam o restante. No cabeçalho do layout, a função `vite` escreve as tags necessárias para o ambiente atual. Com React, use `viteReactRefresh` antes de `vite`.

Se a página abrir sem estilos, confira se o servidor de desenvolvimento está ligado ou se você executou o build. A ausência dos arquivos pode aparecer como um aviso nos registros.

```ts
laravel({
    input: ['resources/css/app.css', 'resources/js/app.tsx'],
}),
```

```html
<!-- resources/views/layout.html -->

<!DOCTYPE html>
<html lang="en">
    <head>
        {{head}}
        {{viteReactRefresh}}
        {{vite "resources/css/app.css" "resources/js/app.tsx"}}
    </head>
    <body>
        {{block "content" .}}{{end}}
    </body>
</html>
```

<a name="processing-static-assets"></a>
## Imagens e fontes

Uma imagem processada pelo Vite ganha uma versão própria. Isso é útil quando o logotipo é atualizado e os navegadores ainda têm a imagem antiga em cache. Um endereço absoluto que aponta para um arquivo de `public`, como `/favicon.ico`, é servido diretamente.

<a name="in-javascript-and-css"></a>
### Referências em JavaScript e CSS

Importe a imagem no script ou indique um caminho relativo na folha de estilos. Resolva esse caminho a partir do arquivo que o contém. No exemplo, partir de `resources/js/pages` e subir dois diretórios leva a `resources`, onde está a pasta de imagens.

```tsx
import laravel from '../../images/laravel.svg';

export default function Welcome() {
    return <img src={laravel} alt="Laravel" />;
}
```

<a name="in-views"></a>
### Imagens usadas nas views

O template HTML não faz uma importação JavaScript. Registre os arquivos na opção `assets` do plugin e use `viteAsset` com o caminho original. Em desenvolvimento, a função aponta para o servidor do Vite. Após o build, ela consulta o manifesto. Também funciona ao renderizar uma view de e-mail ou de um job.

```ts
laravel({
    input: 'resources/js/app.tsx',
    assets: ['resources/images/**', 'resources/fonts/**'],
}),
```

```html
<img src="{{viteAsset "resources/images/logo.png"}}" alt="Acme">
```

<a name="environment-variables"></a>
## Configurações expostas no navegador

As variáveis com prefixo `VITE_` chegam ao JavaScript da página. Use essa opção para configurações públicas, como uma chave destinada ao navegador. Mantenha senhas, chaves privadas e credenciais de banco exclusivamente no servidor.

```ini
VITE_SENTRY_DSN=https://4f2a9c1b@o1.ingest.sentry.io/7
```

```ts
const dsn = import.meta.env.VITE_SENTRY_DSN;
```

<a name="vite-in-tests"></a>
## O Vite nos testes

Sem um build, a função `vite` produz um comentário e `viteAsset` devolve um endereço vazio. A página ainda pode ser testada e os avisos ficam registrados. Inclua uma execução dos testes após o build para detectar imagens que deveriam estar no manifesto e ficaram de fora.
