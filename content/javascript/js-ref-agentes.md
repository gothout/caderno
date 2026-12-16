Um catálogo tem muitas sessões de estudo. Você quer calcular os totais em paralelo sem bloquear os controles da página. Um **agent** é uma unidade de execução do modelo de JavaScript. Um Web Worker permite realizar trabalho em outro agent e devolver o resultado por mensagens.

## Três formas de enviar dados

| Estratégia | O que acontece |
| --- | --- |
| Cópia estruturada | `postMessage(dados)` copia os valores compatíveis. Alterações no objeto recebido não mudam o original. |
| Transferência | `postMessage(buffer, [buffer])` entrega o armazenamento de um `ArrayBuffer` ao destino e desvincula o original. |
| Compartilhamento | Um `SharedArrayBuffer` permite que os dois lados observem os mesmos bytes. O programa precisa coordenar os acessos. |

## Calcular em outro arquivo

Em uma pasta nova, crie o arquivo `soma.js`.

```mjs
self.onmessage = ({ data }) => {
  const tempos = new Uint16Array(data);
  const total = tempos.reduce((soma, n) => soma + n, 0);
  self.postMessage(total);
};
```

Ao lado dele, crie `index.html`. Sirva a pasta por HTTP como na [aula de módulos para a web](js-ref-modulos-web.md).

```html
<!doctype html>
<html lang="pt-BR">
  <meta charset="utf-8">
  <title>Tempo de estudo</title>
  <output id="total">Somando…</output>
  <script type="module">
    const worker = new Worker("./soma.js", { type: "module" });
    const tempos = new Uint16Array([15, 25, 10]);
    worker.onmessage = ({ data }) => {
      document.querySelector("#total").value = data + " min";
      worker.terminate();
    };
    worker.postMessage(tempos.buffer, [tempos.buffer]);
    console.log(tempos.byteLength);
  </script>
</html>
```

O console registra zero porque o armazenamento foi transferido. A página recebe `50 min`. O worker calcula e a thread principal atualiza o documento.

## Coordenar memória compartilhada

Na web, o uso de `SharedArrayBuffer` em mensagens requer um contexto seguro e isolamento entre origens. Verifique `crossOriginIsolated`. Com uma view de inteiros compartilhada, `Atomics.add` faz uma atualização indivisível. Separar leitura e escrita permitiria que um agent sobrescrevesse a atualização do outro.

Em um protocolo de produtor e consumidor, o produtor grava os dados, publica um sinal com `Atomics.store` e usa `Atomics.notify`. O consumidor verifica a condição novamente após acordar. Um worker pode esperar com `Atomics.wait` em uma view compatível. Na thread principal do navegador, prefira mensagens ou `waitAsync` onde disponível.

Um **mutex** dá acesso exclusivo a uma região. Um **semáforo** limita a quantidade de participantes. Esperar em um loop ocupado, o **spinlock**, consome CPU. Ao combinar locks, siga uma ordem comum de aquisição para evitar que duas tarefas esperem uma pela outra. Um algoritmo **lock-free** precisa garantir progresso mesmo quando um participante para.
