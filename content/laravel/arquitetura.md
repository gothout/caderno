Imagine que você abre uma biblioteca no celular e toca no livro de número 42. Como o título sai do banco de dados e chega à sua tela? Vamos acompanhar esse caminho em cinco aulas. Você pode fazer a excursão inteira antes de instalar qualquer coisa.

## Dois programas conversando

O **navegador** executa a interface, a parte que você vê e toca. Ele roda HTML, CSS e JavaScript. O **servidor** é um programa que espera pedidos, trabalha com os dados e devolve uma resposta. No nosso exemplo, esse programa é escrito em Go.

Go é a linguagem. Laravel Go é um **framework**, um conjunto de ferramentas e convenções que organiza o programa. Ele já sabe receber uma requisição HTTP, escolher uma função, consultar dados e enviar uma resposta. Você decide quais livros existem e quem pode lê-los.

## A viagem de um clique

O navegador solicita `GET /api/livros/42`. A palavra `GET` indica uma leitura. O caminho identifica o recurso. O número é o identificador do livro.

1. O **núcleo HTTP**, ou kernel, recebe o pedido e prepara a requisição. Ela reúne método, endereço, cabeçalhos e outras informações daquela visita.
2. Os **middlewares globais** executam verificações comuns a várias rotas. Um middleware pode mudar a requisição, responder imediatamente ou delegar o trabalho ao próximo componente.
3. O **roteador** compara o método e o caminho com as rotas cadastradas. A rota `/api/livros/{livro}` captura o valor `42` e indica qual função executar.
4. Os **middlewares da rota** aplicam regras específicas. Numa área restrita, por exemplo, podem interromper a viagem de um visitante sem login.
5. O **handler** é a função que atende aquela rota. Ela coordena as operações e decide como responder. Se você já ouviu falar em controller, o papel é parecido.
6. O **modelo** representa os dados do livro. Uma consulta pede ao **banco de dados** a linha de número 42. O banco guarda os dados mesmo depois que você fecha o navegador.
7. O handler monta uma **resposta**. Os middlewares têm outra oportunidade de atuar na saída. O núcleo envia o resultado e o navegador mostra o título.

O corpo de uma resposta em JSON pode ser tão pequeno quanto este objeto.

```json
{"id":42,"titulo":"O jardim das ideias"}
```

JSON é uma maneira de escrever dados que os dois programas entendem. A função que lê o livro não precisa saber a cor do botão. A interface não precisa conhecer a senha do banco.

## O servidor já estava ligado

Quando você inicia o processo, `main.go` chama o Laravel com as opções de `bootstrap/app.go`. É nesse momento que ele lê a configuração, organiza serviços e registra rotas. O servidor passa a escutar uma porta. Esse preparo é compartilhado por muitas visitas.

Cada nova requisição recebe o próprio **contexto**. Em Go, o contexto transporta informações da operação, como um cancelamento ou um prazo. No Laravel Go ele também dá acesso à aplicação. Se dois leitores pedirem livros diferentes ao mesmo tempo, cada handler trabalha com sua própria requisição.

## Três maneiras de conferir o caminho

- Se o caminho não existir e não houver arquivo nem rota alternativa para servi-lo, a resposta será `404`. Comece conferindo a rota.
- Se o caminho existir mas não aceitar o método enviado, a resposta será `405`. Confira se usou `GET` ou `POST`.
- Se a rota existir e o livro não for encontrado, a consulta também pode levar a um `404`. Agora procure o identificador e os dados.

**Experimente explicar em voz alta.** Em que ponto você impediria um visitante sem login de abrir um livro privado? Onde mudaria a cor da capa?

Uma possível resposta é verificar a identidade em um middleware e a permissão para o livro no servidor, antes de devolver os dados. A cor da capa exibida pode mudar no CSS. Esconder um botão na tela, por si só, ainda permite fazer a requisição.

A seguir, vamos localizar essas peças nas pastas. Depois da excursão, a [referência sobre o ciclo de vida](lifecycle.md) detalha a ordem exata de inicialização e encerramento.
