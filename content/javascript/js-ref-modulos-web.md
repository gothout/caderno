Uma aula em HTML precisa importar uma função por um nome curto. No navegador, um caminho como `./tempo.js` identifica uma URL relativa. Um nome sem caminho, como `estante/tempo`, precisa de uma regra de resolução. O **import map** oferece essa regra diretamente no documento.

## Um exemplo sem ferramentas de build

Em uma pasta nova, crie `tempo.js`.

```mjs
export function duracao(minutos) {
  const horas = Math.floor(minutos / 60);
  return `${horas} h e ${minutos % 60} min`;
}
```

Ao lado dele, crie `index.html`. Coloque o mapa antes do primeiro script que usa seus nomes.

```html
<!doctype html>
<html lang="pt-BR">
  <meta charset="utf-8">
  <title>Duração</title>
  <p id="saida">Calculando…</p>
  <script type="importmap">
    { "imports": { "estante/tempo": "./tempo.js" } }
  </script>
  <script type="module">
    import { duracao } from "estante/tempo";
    document.querySelector("#saida").textContent = duracao(95);
  </script>
</html>
```

Sirva a pasta com `python3 -m http.server 8080 --bind 127.0.0.1`. Acesse `http://127.0.0.1:8080`. O resultado deve ser “1 h e 35 min”. A abertura direta por `file:` pode impedir o carregamento de módulos.

## Diagnosticar carregamentos

O servidor precisa devolver JavaScript com tipo MIME adequado, como `text/javascript`. Requisições entre origens também dependem de CORS. Um erro de MIME com resposta HTML costuma indicar um caminho que devolveu a página inicial no lugar do módulo.

A entrada `imports` vale para o documento. A opção `scopes` permite regras diferentes conforme a URL de quem importa. Teste o suporte com `HTMLScriptElement.supports?.("importmap")`. Os módulos importados pela mesma URL e tipo normalmente compartilham uma avaliação no documento.

Um worker de módulo pode ser criado com `new Worker(new URL("./tarefas.js", import.meta.url), { type: "module" })`. Ele possui seu próprio ambiente. Use caminhos resolvíveis dentro dele, pois o mapa do documento não se aplica ao worker.
