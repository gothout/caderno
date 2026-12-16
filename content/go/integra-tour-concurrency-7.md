Muitas árvores binárias diferentes podem guardar a mesma sequência de valores. Veja, por exemplo, estas duas árvores com a sequência 1, 1, 2, 3, 5, 8, 13.

[Ver a ilustração original das duas árvores](https://go.dev/tour/static/img/tree.png)

```text
       3                 8
     /   \             /   \
    1     8           3     13
   / \   / \         / \
  1   2 5   13      1   5
                   / \
                  1   2
```

<!-- fala: Na primeira árvore, a raiz é três. À esquerda há um nó de valor um com filhos um e dois. À direita há um oito com filhos cinco e treze. Na segunda árvore, a raiz é oito. O filho da direita é treze. O da esquerda é três, com filhos um e cinco. Aquele um, por sua vez, tem filhos um e dois. Ao visitar a esquerda, o nó atual e depois a direita, a ordem dos valores é a mesma nas duas árvores. -->

Na maioria das linguagens, uma função para verificar se duas árvores binárias armazenam a mesma sequência é bastante complexa. Vamos usar a concorrência e os channels do Go para escrever uma solução simples.

O exemplo usa o pacote `tree`, que define o tipo a seguir.

```go
type Tree struct {
    Left  *Tree
    Value int
    Right *Tree
}
```

<!-- fala: A struct Tree contém três campos. Left é um ponteiro para a árvore da esquerda. Value guarda o inteiro do nó atual. Right é um ponteiro para a árvore da direita. -->

O enunciado continua na [próxima página](https://go.dev/tour/concurrency/8).
