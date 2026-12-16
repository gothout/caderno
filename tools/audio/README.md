# Episódios do Caderno

Cada aula tem um MP3 mono a 24 kHz e 32 kbit/s. A voz padrão é Santa, do Kokoro, em português do Brasil. A fala é sintética. O roteiro mantém as explicações, abre com uma pergunta e propõe uma revisão no fim. Na coleção **Na íntegra**, o roteiro percorre a prosa e as tabelas da tradução. Cada bloco de código ou saída tem uma explicação própria no comentário `<!-- fala: ... -->`. O gerador verifica se há uma fala para cada exemplo e recusa falas excedentes. A voz explica as operações e os resultados sem soletrar o código. Para conferir cada linha e os comandos exatos, consulte a aula escrita.

## Gerar localmente

Use Python 3.12. No Linux, execute estes comandos na raiz do projeto.

```sh
python3.12 -m venv tools/audio/.venv
. tools/audio/.venv/bin/activate
python -m pip install -r tools/audio/requirements.txt
python tools/audio/gerar.py --script laravel/arquitetura
python tools/audio/gerar.py laravel/arquitetura
```

O primeiro áudio baixa o modelo e as vozes para `~/.cache/caderno/voz`. A opção `--cache DIRETORIO` permite mudar essa pasta. O programa verifica o SHA-256 dos arquivos antes de usá-los. Após o download, a síntese roda localmente, sem enviar o texto a uma API. O pacote `imageio-ffmpeg` fornece o codificador nas plataformas suportadas.

| Comando | Resultado |
| --- | --- |
| `python tools/audio/gerar.py` | Gera todas as aulas pendentes. |
| `python tools/audio/gerar.py html css javascript vue` | Processa só as trilhas escolhidas, nessa ordem. |
| `python tools/audio/gerar.py --workers 1 go/instalacao` | Limita o uso de CPU. |
| `python tools/audio/gerar.py --check` | Confere todos os hashes e lista pendências, sem sintetizar. |
| `python tools/audio/gerar.py --force html/texto` | Recria a aula, mesmo que esteja atualizada. |
| `python tools/audio/gerar.py --script javascript/integra-js-introducao` | Exibe o roteiro da página de introdução. A edição publicada usa somente `pm_santa`. |

Em `public/audio/<trilha>/<slug>.mp3` fica o episódio pronto. O arquivo `public/audio/index.json` registra a voz, a duração em segundos, o tamanho em bytes e os hashes do Markdown, do roteiro com pausas e do MP3. Quando a edição do Markdown preserva o roteiro e as pausas, o gerador confere a voz e a integridade do MP3 antes de atualizar o hash da aula sem sintetizar a mesma fala novamente. O comando `--check` também lê todo o MP3 para conferir seu hash e retorna um código diferente de zero se houver pendências. Após uma interrupção, execute outra vez. O progresso é salvo ao concluir cada aula.

## Acelerar em uma GPU NVIDIA

Em um ambiente virtual separado, instale as dependências acima. Depois, troque o ONNX Runtime pela variante para GPU. Use um driver compatível com CUDA 13.

```sh
python -m pip uninstall -y onnxruntime
python -m pip install 'onnxruntime-gpu[cuda,cudnn]==1.32.0'
python tools/audio/gerar.py --cuda --workers 2 laravel/arquitetura
```

A opção `--cuda` baixa o modelo otimizado pela NVIDIA. As duas distribuições do ONNX Runtime fornecem o mesmo módulo. Mantenha somente uma por ambiente. Se a memória da placa for limitada, comece com `--workers 1`.

## Editar o roteiro

- Ajuste a pergunta de abertura e revisão em `perguntas.txt` ou `perguntas-<trilha>.txt`, uma linha por identificador de aula.
- Edite a interpretação de Markdown, exemplos e pausas em `podcast.py`.
- Corrija pronúncias em `narracao.py`. As alterações valem apenas para a voz.
- Revise o resultado com `--script`, gere o episódio e ouça o MP3. Nomes próprios e termos técnicos ainda podem soar imprecisos.
- Execute `python -m unittest discover -s tools/audio` para testar o roteiro e a verificação dos arquivos.

O repositório guarda o gerador e os roteiros. A pasta de saída, os pesos e os binários de terceiros ficam fora do Git.

## Créditos

A síntese usa [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) e suas [vozes brasileiras](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md). Os pesos do modelo original e da [versão otimizada pela NVIDIA](https://huggingface.co/nvidia/kokoro-82M-onnx-opt) estão sob a licença Apache 2.0. Os arquivos para CPU e os estilos de voz vêm da [distribuição Kokoro ONNX v1.0](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0). Consulte as licenças e os créditos de cada trilha antes de redistribuir as gravações.

## Gerar enquanto escreve outras aulas

Abra um terminal para a fila. O arquivo pode começar vazio e o gerador só lê linhas completas.

```sh
python tools/audio/gerar.py --fila /tmp/caderno-prontas.txt
```

Em outro terminal, acrescente cada aula após revisar o Markdown, a pergunta e a entrada do índice. Use `>>` para preservar as linhas já processadas.

```sh
printf '%s\n' laravel/arquitetura >> /tmp/caderno-prontas.txt
printf '%s\n' html/primeira-pagina vue/ambiente >> /tmp/caderno-prontas.txt
printf '%s\n' FIM >> /tmp/caderno-prontas.txt
```

As aulas recebidas enquanto outro lote está rodando entram no lote seguinte. Repita o identificador para reavaliar um texto revisado. A linha `FIM` encerra a fila após as aulas anteriores. Para abrir outra fila, use um novo arquivo. Se a execução parar por erro, corrija a causa e reinicie com o mesmo arquivo. Execute um único gerador por pasta de saída para manter o índice consistente.

## Reunir uma trilha inteira em um MP3

Depois de gerar os episódios, monte um livro por trilha. Para escolher só algumas, passe os identificadores na ordem desejada. Sem argumentos, o programa monta todos os livros.

```sh
python tools/audio/livros.py html css javascript vue
python tools/audio/livros.py go laravel
python tools/audio/livros.py --destino ./livros
python tools/audio/livros.py --integral go javascript --destino ./livros
```

A pasta padrão é `/tmp/caderno-release`. Cada arquivo `caderno-<trilha>.mp3` contém os episódios na ordem de `content/<trilha>/index.json`. A opção `--integral` gera `documentacao-go.mp3` e `documentacao-javascript.mp3`, com um capítulo por página traduzida. A ordem vem dos volumes de Go e do mapa das fontes de JavaScript, como no site. Abra o arquivo em um reprodutor com suporte a capítulos ID3 para navegar pelos títulos. Em outros reprodutores, a trilha toca de forma contínua.

O programa confere os episódios da voz Santa com `gerar.py --check` e interrompe a montagem se faltar alguma aula ou se o roteiro mudou. O FFmpeg copia o áudio comprimido a 32 kbit/s e grava os títulos e tempos dos capítulos em ID3v2.4. Antes de substituir um livro, o programa decodifica o resultado inteiro, confere os capítulos e compara o SHA-256 dos quadros de áudio com o dos episódios em sequência. A montagem dispensa GPU e novos downloads de modelos.
