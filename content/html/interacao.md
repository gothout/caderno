Desconecte o mouse por um minuto e tente estudar apenas com o teclado. Você consegue abrir a explicação, marcar uma atividade e avançar para a próxima? Os controles nativos já oferecem boa parte dessas interações.

## Crie uma revisão que abre sob demanda

```html
<h2>Teste de memória</h2>
<p>Qual elemento dá nome a uma tabela?</p>
<details>
  <summary>Conferir a resposta</summary>
  <p>Use <code>caption</code> dentro de <code>table</code>.</p>
</details>
<label>
  <input type="checkbox" name="revisei">
  Revisei esta resposta
</label>
<a href="./aulas/html.html">Avançar para a aula</a>
```

O resumo é o controle que alterna entre aberto e fechado. A caixa guarda uma escolha enquanto você interage com a página. A persistência entre visitas será tratada na trilha de JavaScript.

## Percorra o caminho do foco

Pressione Tab para avançar e Shift com Tab para voltar. Ative o resumo com Enter ou Espaço. Marque a caixa com Espaço e siga o link com Enter. Observe se a indicação de foco está sempre visível. Escreva a marcação na ordem em que as pessoas precisam navegar, inclusive no celular.

Dentro de formulários, declare `type="button"` nos botões que executam ações locais via script. Um botão sem tipo pode enviar o formulário. Uma `div` com um clique programado exige trabalho adicional para responder ao teclado e informar sua função aos leitores de tela.

### Experimente e confira

Abra a resposta já na primeira visita. A solução é acrescentar o atributo booleano `open` ao início de `details`. Tente depois `open="false"`. A resposta permanece aberta porque a presença do atributo ativa o estado. Para iniciar fechada, remova o atributo.
