A mesma função que ordena títulos funciona em um navegador, num processo de servidor e em um worker. Já uma operação que muda o texto de um botão depende da presença de um documento. Para encontrar a documentação certa, descubra quem fornece o recurso.

## Mapa das camadas

| Origem | Responsabilidade | Onde consultar |
| --- | --- | --- |
| ECMAScript | Gramática, tipos, funções, coleções, Promises e outras regras da linguagem. | [ECMA-262](https://tc39.es/ecma262/) |
| Internacionalização | Formatação de números, datas e mensagens, comparação e segmentação por idioma. | [ECMA-402](https://tc39.es/ecma402/) |
| DOM | Estrutura do documento e operações sobre elementos, nós e eventos. | [Referência do DOM](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model) |
| APIs da web | Recursos como Fetch, workers, armazenamento e áudio. | [Catálogo de Web APIs](https://developer.mozilla.org/en-US/docs/Web/API) |
| Node.js | Integração com o processo, arquivos, streams e módulos próprios do ambiente. | [Documentação do Node.js](https://nodejs.org/api/) |

A especificação Web IDL descreve interfaces e conversões que conectam muitas APIs da web ao JavaScript. Um **engine** executa a linguagem. Um browser ou runtime integra o engine à plataforma. Um **shell** ou console oferece uma maneira de executar instruções interativamente.

## Inspecionar o ambiente atual

```js
const recursos = ["Map", "Intl", "document", "fetch", "process"];
for (const nome of recursos) {
  console.log(nome, typeof globalThis[nome]);
}
```

Map e Intl são objetos da biblioteca da linguagem, com Map exposto como função construtora. Em uma aba comum, espere encontrar `document`. No Node.js, `process` dá acesso ao processo atual. Vários runtimes também disponibilizam `fetch`.

O comitê TC39 trabalha nas propostas de evolução do ECMAScript. Uma página de documentação pode descrever uma proposta ainda indisponível onde você executa o programa. Confira a compatibilidade do método específico e teste nos ambientes que seu projeto pretende atender.
