O botão de volume resolve uma parte do problema. Legendas sincronizadas também permitem acompanhar a fala com o som desligado. Uma transcrição permite pesquisar e revisar.

## Reprodutores nativos

```html
<audio controls preload="metadata" src="episodio.mp3"></audio>
<a href="episodio.mp3" download>Baixar o áudio</a>
<video controls playsinline preload="metadata" poster="abertura.jpg" width="640" height="360">
  <source src="aula.webm" type="video/webm">
  <source src="aula.mp4" type="video/mp4">
  <track default kind="captions" src="aula.vtt" srclang="pt-BR" label="Português">
</video>
<a href="transcricao.html">Ler a transcrição</a>
```

`controls` exibe os controles do navegador. `playsinline` pede que o vídeo continue na página quando possível. `preload` é uma preferência de carregamento. Use `none` para uma longa lista de episódios e `metadata` quando a duração for importante. O navegador pode impedir a reprodução automática com som. Dê o controle de início a quem estuda.

## Uma faixa com dois trechos

Salve como `aula.vtt` em UTF-8. A resposta HTTP deve identificar o conteúdo como `text/vtt`.

```text
WEBVTT

00:00:00.000 --> 00:00:03.500
Vamos acompanhar uma requisição.

00:00:03.500 --> 00:00:06.000
[Teclado] O navegador envia um GET.
```

Use `captions` para fala e sons relevantes, `subtitles` para legendas de tradução, `descriptions` para ajudar a descrever o visual e `chapters` para marcar a navegação. `metadata` guarda informações voltadas ao código. Verifique quais tipos o player escolhido apresenta ao usuário.

Teste o vídeo sem som e só com o teclado. Se a imagem revela um resultado importante, inclua esse resultado também na narração e na transcrição.
