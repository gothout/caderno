Volte ao projeto `estante-vue` que consulta a API JSON. Depois da compilação, a interface vira um conjunto de arquivos estáticos. O próprio Laravel Go pode entregá-los ao lado da rota de aulas. Vamos testar esse formato localmente antes de escolher uma hospedagem.

## Prepare a pasta de destino

Neste exemplo, a pasta de trabalho contém `estante-vue` e `laboratorio-go` lado a lado. A aplicação Go fica em `laboratorio-go/go`. Vamos reservar o caminho `/estante/` para a interface e manter `/api/aulas` no endereço original.

Em um terminal Linux, entre na pasta do Vue e rode a sequência abaixo. Use um destino novo para evitar substituir algum site já publicado.

```shell
cd estante-vue
npx vite build --base=/estante/
mkdir -p ../laboratorio-go/go/public/estante
cp -R dist/. ../laboratorio-go/go/public/estante/
```

A opção `base` faz o HTML apontar para os arquivos JavaScript e CSS sob o prefixo correto. A chamada de `fetch` continua começando com uma barra e procura a API na raiz da origem. O Laravel Go [serve arquivos da pasta pública](https://laravel.com/go/docs/main/structure#the-public-directory) quando a requisição não corresponde a outra rota. Coloque ali apenas o que pode ser baixado por qualquer visitante.

## Teste sem o servidor do Vue

Encerre o Vite. Se o servidor Go já estiver na porta 8000, mantenha-o em execução ou reinicie-o com os comandos abaixo a partir de `estante-vue`.

```shell
cd ../laboratorio-go/go
go run . serve --host 127.0.0.1 --port 8000
```

Abra `http://127.0.0.1:8000/estante/` e confira se as três aulas aparecem. Examine as requisições de HTML, JavaScript, CSS e JSON. Todas devem ter a mesma origem. A configuração `server.proxy` usada no desenvolvimento já não participa do caminho.

## Planeje a publicação

Siga o [guia de implantação do Laravel Go](https://laravel.com/go/docs/main/deployment) para configurar o ambiente de produção, o binário, a pasta pública e o armazenamento. Use HTTPS e mantenha o arquivo de configuração privado. O endereço local desta aula fica acessível apenas na máquina que iniciou o processo.

### Experimente e confira

Mude o título do catálogo, recarregue a aba e observe que a versão compilada continua igual. Execute novamente o build e copie a saída atualizada para a pasta do laboratório. Agora o novo título deve aparecer. Se a tela ficar vazia, verifique na aba Rede se os caminhos dos arquivos começam com `/estante/` e respondem com sucesso.
