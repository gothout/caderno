Um leitor termina um livro e pede um certificado em PDF. Gerar o arquivo pode levar alguns segundos. Vamos decidir o que precisa acontecer durante a requisição e o que pode esperar.

## Devolver uma resposta rápida

O servidor confirma a identidade do leitor, verifica se ele concluiu o livro e registra o pedido. Se o pedido foi aceito para processamento posterior, pode responder com o status HTTP `202` e um identificador. A tela passa a mostrar “Preparando certificado”.

O código que gera o PDF pode ser um **job**, uma unidade de trabalho. A **fila** guarda o que ainda precisa ser feito. O **worker** é o processo que busca um job, executa o trabalho e registra o resultado. O comportamento depende do driver escolhido. Um driver síncrono executa o trabalho no próprio processo.

Se o worker parar e a fila for persistente, o pedido pode continuar aguardando. Confira o processo e os logs antes de concluir que o botão falhou. Um job pode ser repetido depois de uma falha. Guarde o identificador do pedido e confira se o arquivo já foi gerado antes de repetir a operação.

## Eventos, ouvintes e agenda

Um **evento** descreve algo que ocorreu, por exemplo, “certificado gerado”. Um **listener** é uma função interessada nessa ocorrência. Um listener pode avisar a pessoa por e-mail e outro pode atualizar uma estatística. Um listener pode ser executado imediatamente ou encaminhado para uma fila.

O **agendador** inicia tarefas em determinados horários. Por exemplo, um comando pode procurar certificados vencidos toda madrugada. Um **comando** é um ponto de entrada pelo terminal e também pode usar o banco e os serviços da aplicação.

## Cache, sessão e arquivos

- O **cache** guarda um resultado que pode ser reconstruído, como a lista dos livros mais lidos. Quando ficar desatualizado, expire ou invalide a entrada.
- A **sessão** relaciona requisições de um mesmo visitante. Nas rotas web do projeto, cookies ajudam a manter essa continuidade. Uma API precisa de uma estratégia de identificação adequada ao cliente.
- O **armazenamento de arquivos** recebe o PDF. Um certificado privado precisa de autorização também no download.
- Os **logs** registram acontecimentos. O **rastreamento** mostra como as operações se encadeiam e onde o tempo foi gasto.

## Confira se você entendeu

Um PDF aparece duas vezes depois de uma tentativa automática. Qual peça você investigaria? E se o PDF estiver pronto, mas o e-mail nunca chegar?

No primeiro caso, investigue se o job verifica o identificador antes de gravar de novo. No segundo, confira se o evento foi disparado, se o listener está registrado e se o envio enfileirado foi consumido.

Você já consegue seguir uma requisição, localizar os arquivos e separar o trabalho imediato do trabalho em segundo plano. Passe à [instalação](installation.md) ou explore [filas](queues.md), [eventos](events.md) e [agendamento](scheduling.md).
