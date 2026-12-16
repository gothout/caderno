Quem acompanha uma aula no ônibus pode querer só o áudio. Quem está sem fones precisa do texto. Disponibilize as duas opções no mesmo ponto do documento e deixe a pessoa escolher quando começar.

## Monte o reprodutor

Para testar, salve uma gravação curta como `aula.mp3` ao lado do índice. Use o controle nativo do navegador, que já oferece reprodução, pausa e navegação pelo tempo.

```html
<h2>Como funciona uma URL</h2>
<audio controls preload="metadata" src="aula.mp3"></audio>
<p><a href="aula.mp3" download>Baixar a aula em MP3</a></p>
<details>
  <summary>Ler transcrição</summary>
  <p>Um endereço pode apontar para uma página e uma seção dentro dela.</p>
</details>
```

O atributo `preload` dá uma sugestão ao navegador. A opção `metadata` permite buscar informações como a duração sem solicitar de início todo o conteúdo. O dispositivo pode ajustar essa escolha. Coloque o link de download fora do elemento para que ele fique visível também quando a reprodução falhar.

## Adicione texto sincronizado a vídeos

Para vídeo, o elemento `track` referencia legendas em formato WebVTT. Salve o arquivo com a extensão `.vtt` e mantenha uma linha vazia após o cabeçalho.

```html
<video controls preload="metadata" src="aula.mp4">
  <track kind="captions" src="aula.vtt"
         srclang="pt-BR" label="Português" default>
</video>
```

```text
WEBVTT

00:00:00.000 --> 00:00:03.000
[Som de teclado] Abra o arquivo da aula.
```

### Experimente e confira

Acrescente uma segunda fala de três a seis segundos. Após uma linha vazia, escreva `00:00:03.000 --> 00:00:06.000` e, na próxima linha, a fala. Sirva os arquivos no mesmo site, habilite as legendas e avance para o quarto segundo. A segunda frase deve estar visível.
