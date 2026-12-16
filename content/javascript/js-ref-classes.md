Uma sessão aceita acréscimos de minutos. Se qualquer parte do programa puder escrever o total diretamente, uma validação feita apenas no formulário pode ser esquecida em outro ponto. Uma classe reúne o estado e as operações autorizadas.

```js
class Sessao {
  static limite = 180;
  #minutos = 0;

  constructor(titulo) {
    this.titulo = titulo;
  }

  registrar(n) {
    if (!Number.isInteger(n) || n <= 0 || n + this.#minutos > Sessao.limite) {
      throw new RangeError("Duração fora do limite");
    }
    this.#minutos += n;
  }

  get minutos() { return this.#minutos; }
  resumo() { return `${this.titulo} · ${this.minutos} min`; }
}

class Revisao extends Sessao {
  constructor(titulo, tema) {
    super(titulo);
    this.tema = tema;
  }
  resumo() { return `${super.resumo()} · ${this.tema}`; }
}

const aula = new Revisao("Leitura", "CSS");
aula.registrar(25);
console.log(aula.resumo());
console.log(aula instanceof Sessao);
```

A saída mostra “Leitura · 25 min · CSS” e `true`. A classe derivada usa `super(titulo)` para inicializar a instância antes de consultar `this`. Em `super.resumo()`, o método herdado recebe a própria instância como contexto.

## Distinguir estado individual e compartilhado

`titulo` e `tema` são campos públicos da instância. `#minutos` é privado e só pode ser referido diretamente dentro da classe que o declara. A subclasse lê o total por meio do getter. O limite estático pertence à classe e pode ser lido como `Sessao.limite`.

Uma declaração `class` só pode ser usada depois da inicialização. Também é possível guardar uma expressão de classe em uma variável, como `const Registro = class {};`. Os métodos comuns ficam no prototype.

**Experimente** duas sessões independentes. Depois de registrar 25 minutos na primeira, a segunda permanece com zero. Para mudar a regra de todas as sessões, altere o limite estático em um teste separado.
