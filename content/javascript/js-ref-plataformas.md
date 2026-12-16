O cálculo da meta de leitura só precisa de números. Já a origem desses números pode ser um formulário ou um argumento do terminal. Para compartilhar o cálculo entre ambientes, isole as entradas e saídas.

## Um núcleo compartilhado

Crie `meta.mjs`. A extensão deixa explícito para o Node.js que este é um módulo ECMAScript.

```mjs
export function restantes(meta, feitos) {
  if (![meta, feitos].every(n => Number.isFinite(n) && n >= 0)) {
    throw new RangeError("Informe tempos válidos");
  }
  return Math.max(0, meta - feitos);
}
```

Ao lado, crie `terminal.mjs` e execute `node terminal.mjs 60 25`.

```mjs
import { restantes } from "./meta.mjs";
const [meta, feitos] = process.argv.slice(2).map(Number);
console.log(restantes(meta, feitos));
```

A saída deve ser `35`. Uma página com `<script type="module">` pode usar o mesmo import e obter os argumentos dos campos de um formulário. O núcleo não consulta `process` nem `document`. Isso permite testá-lo em ambos os ambientes.

## Reconhecer os formatos

| Formato ou ferramenta | Como identificar |
| --- | --- |
| ESM | Usa `import` e `export`. No Node.js, `.mjs` ou `"type": "module"` no `package.json` deixam a escolha explícita. |
| CommonJS | Usa `require` e `module.exports`. A extensão `.cjs` identifica esse formato no Node.js. Ao importar CommonJS em ESM, a exportação padrão representa `module.exports`. |
| AMD e UMD | Aparecem em bibliotecas anteriores ao suporte amplo a ESM. AMD usa `define` e UMD seleciona um formato conforme o ambiente. |
| Transpiler | Transforma a sintaxe para o ambiente de destino. |
| Bundler | Percorre dependências, resolve nomes de pacotes e gera arquivos para entrega. Pode separar trechos carregados sob demanda ou remover exportações sem uso. |
| TypeScript | Verifica tipos conforme as regras de resolução configuradas. Um `import type` só traz informação para a verificação e é removido na saída. |

Um pacote pode limitar os caminhos públicos por meio de `exports` em `package.json`. Um import de CSS que funciona no build do Vite também pode depender da transformação da ferramenta. Ao portar código, confira a resolução dos caminhos, o formato dos módulos e a disponibilidade das APIs por separado.
