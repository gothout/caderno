O cadastro de leitores atribui um código sequencial a cada pessoa e registra uma modalidade. A sequência pertence à classe. O nome, a modalidade e o código pertencem a cada instância. A execução de uma classe acontece em etapas distintas.

```js
class Pessoa {
  static proximo;
  static { this.proximo = 100; }
  #codigo = Pessoa.proximo++;

  constructor(nome) {
    this.nome = nome;
  }
  get codigo() { return this.#codigo; }
  descricao() { return `${this.codigo} · ${this.nome}`; }
}

class Aluno extends Pessoa {
  plano = "Livre";
  constructor(nome, plano) {
    super(nome);
    if (plano) this.plano = plano;
  }
  descricao() { return `${super.descricao()} · ${this.plano}`; }
}

console.log(new Aluno("Lia").descricao());
console.log(new Aluno("Caio", "Grupo").descricao());
```

O bloco estático roda ao avaliar a classe e prepara a sequência uma única vez. As duas instâncias recebem 100 e 101. Em `Aluno`, o campo `plano` adquire o padrão depois de `super(nome)` e antes da instrução seguinte do construtor derivado.

## Formas de declarar membros

| Membro | Consequência |
| --- | --- |
| [`constructor`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor) | Executa a inicialização de uma instância. Uma classe só pode ter um construtor explícito. |
| [Campos públicos](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Public_class_fields) | Cada instância recebe seus próprios campos. Uma expressão como `itens = []` cria um novo array a cada construção. |
| [Elementos privados](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements) | O prefixo `#` restringe a referência direta ao corpo da classe que declarou o nome. |
| [`static`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/static) | Define um método ou campo na classe. Um bloco `static { ... }` aceita várias instruções de inicialização. |
| [`extends`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends) | Estabelece a herança. `super` permite chamar o construtor ou métodos definidos acima. |

Métodos comuns definidos no corpo são compartilhados pelo prototype. Todo o corpo da classe usa strict mode. Uma chamada sem `new` falha. Se um construtor base chamar um método que a subclasse substituiu, esse método pode rodar antes de os campos derivados existirem. Prefira fazer a etapa dependente desses campos após a inicialização.
