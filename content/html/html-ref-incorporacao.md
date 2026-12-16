Um `iframe` carrega outro documento, com janela própria. Antes de incorporar, decida o que ele precisa fazer. Para exibir uma tabela estática, por exemplo, não há motivo para permitir scripts.

```html
<iframe title="Prévia do catálogo"
        src="/previa.html"
        sandbox
        loading="lazy"
        referrerpolicy="no-referrer"></iframe>
<a href="/previa.html">Abrir o catálogo em outra página</a>
```

O atributo `sandbox` vazio aplica restrições. Libere apenas as capacidades necessárias, depois de entender a origem do documento. O atributo `allow` limita recursos sujeitos à política de permissões. Um servidor também pode proibir a incorporação da sua página. Ofereça um link direto se o conteúdo for importante.

## Documentos e desenhos

`object` aceita um recurso externo e conteúdo alternativo. `embed` incorpora um recurso sem filhos. Para documentos que nem todos os navegadores abrem, ofereça também um link para download.

```html
<svg viewBox="0 0 100 20" role="img" aria-label="Progresso de 60%">
  <rect width="100" height="20" fill="silver"></rect>
  <rect width="60" height="20" fill="navy"></rect>
</svg>
<canvas id="grafico" width="300" height="120">
  Segunda, 30 minutos. Terça, 25 minutos.
</canvas>
```

SVG mantém os elementos do desenho acessíveis no DOM e escala sem perder nitidez. Canvas mantém pixels. O tamanho em seus atributos controla a área de desenho. Alterar apenas o tamanho em CSS estica o resultado. Para dados importantes, mantenha uma alternativa textual ou uma tabela fora do desenho. Para uma fórmula matemática, avalie MathML.

## Recursos em evolução

Elementos como `fencedframe` e `model` aparecem em referências experimentais. Confira a compatibilidade antes de contar com isolamento adicional ou modelos em três dimensões. Garanta que a pessoa consiga usar o conteúdo mesmo quando a incorporação falhar.
