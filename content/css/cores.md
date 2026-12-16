Escolha uma cor para papel, uma para texto e outra para ações. Se você usar esses nomes nas regras de toda a estante, uma troca de tema passa a exigir apenas novas definições de cor.

## Crie propriedades personalizadas

```css
:root {
  color-scheme: light;
  --papel: #ffffff;
  --tinta: #173047;
  --acao: #005c59;
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --papel: #142535;
    --tinta: #eff7ff;
    --acao: #77e4cf;
  }
}
body {
  background-color: var(--papel);
  color: var(--tinta);
}
a {
  color: var(--acao);
  text-underline-offset: 0.18em;
}
```

O seletor `:root` aponta para a raiz do documento. Os valores são herdados pelos descendentes e lidos com `var`. Quando a preferência do sistema é escura, a regra condicional substitui a paleta. A propriedade `color-scheme` ajuda o navegador a adaptar os controles nativos.

## Verifique a legibilidade

Use o seletor de cor das ferramentas de desenvolvimento para conferir o contraste entre texto e fundo. Como referência para texto normal, busque pelo menos 4,5 para 1. Mantenha os links sublinhados. Para indicar progresso, inclua a palavra “Concluída” ou um símbolo acompanhado de um nome acessível.

### Experimente e confira

Crie um botão que use o tom de ação no fundo e o tom do papel no texto. Uma solução é `button { background: var(--acao); color: var(--papel); }`. Alterne o tema do sistema e confira o resultado nos dois modos, incluindo o campo de busca.
