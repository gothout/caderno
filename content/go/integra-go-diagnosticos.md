<a name="introduction"></a>
## Introdução

O ecossistema Go oferece uma ampla variedade de APIs e ferramentas para diagnosticar problemas de lógica e desempenho nos programas. Esta página apresenta as ferramentas disponíveis e ajuda você a escolher a mais adequada para o seu problema.

Podemos reunir as soluções de diagnóstico nos seguintes grupos.

- **Profiling.** As ferramentas de profiling analisam a complexidade e os custos de um programa em Go. Elas observam, por exemplo, o uso de memória e as funções chamadas com frequência para identificar os trechos de maior custo.

- **Tracing.** É uma forma de instrumentar o código para analisar a latência ao longo de toda uma chamada ou requisição. Os registros, ou *traces*, dão uma visão de quanto cada componente contribui para a latência total do sistema. Um trace pode atravessar vários processos Go.

- **Debugging.** A depuração permite pausar o programa e examinar sua execução. Com ela, você consegue conferir o estado do programa e o fluxo que ele seguiu.

- **Estatísticas e eventos do runtime.** Coletar e analisar essas informações dá uma visão geral da saúde dos programas em Go. Picos e quedas nas métricas ajudam a identificar mudanças na vazão, no uso dos recursos e no desempenho.

> **Observação.** Algumas ferramentas de diagnóstico interferem umas nas outras. Por exemplo, um perfil detalhado de memória pode distorcer os perfis de CPU. O profiling de bloqueios de goroutines afeta o trace do escalonador. Para obter informações mais precisas, use as ferramentas separadamente.

<a name="profiling"></a>
## Profiling

O profiling ajuda a encontrar trechos de código caros ou chamados com frequência. O runtime do Go fornece [dados de profiling](https://go.dev/pkg/runtime/pprof/) no formato esperado pela [ferramenta de visualização pprof](https://github.com/google/pprof/blob/master/doc/README.md). Dá para coletar esses dados durante os testes com `go test` ou por meio dos endpoints disponibilizados pelo pacote [`net/http/pprof`](https://go.dev/pkg/net/http/pprof/). Depois da coleta, use as ferramentas do pprof para filtrar os dados e visualizar os caminhos de execução mais relevantes.

Estes são os perfis predefinidos apresentados no guia do pacote [`runtime/pprof`](https://go.dev/pkg/runtime/pprof).

- **`cpu`.** Mostra em que o programa gasta tempo enquanto está efetivamente consumindo ciclos de CPU. O tempo em que ele dorme ou espera por operações de entrada e saída fica de fora dessa medida.

- **`heap`.** Traz amostras de alocações de memória. Ajuda a acompanhar o uso atual de memória, consultar o histórico e procurar vazamentos.

- **`threadcreate`.** Mostra as partes do programa que levam à criação de novas threads do sistema operacional.

- **`goroutine`.** Mostra as pilhas de chamadas, ou *stack traces*, de todas as goroutines existentes naquele momento.

- **`block`.** Mostra em que pontos as goroutines ficam bloqueadas esperando por primitivas de sincronização, inclusive channels de timers. Esse perfil vem desativado por padrão. Para ativá-lo, use `runtime.SetBlockProfileRate`.

- **`mutex`.** Mostra a disputa por locks. Experimente esse perfil se suspeitar que a disputa por um mutex impede o aproveitamento da CPU. Ele vem desativado por padrão. Consulte `runtime.SetMutexProfileFraction` para ativá-lo.

**Que outros profilers posso usar em programas Go?**

No Linux, você pode usar as [ferramentas perf](https://perf.wiki.kernel.org/index.php/Tutorial). O perf consegue coletar perfis e reconstruir pilhas de chamadas de código cgo, SWIG e do kernel. Isso ajuda a entender gargalos no código nativo ou no kernel. No macOS, você pode usar o conjunto de ferramentas [Instruments](https://developer.apple.com/library/content/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/).

**Posso coletar perfis dos serviços em produção?**

Sim. É possível coletar perfis em produção com segurança operacional, mas ativar alguns deles, como o de CPU, acrescenta trabalho ao programa. Espere alguma perda de desempenho. Você pode estimar esse impacto medindo o custo adicional do profiler antes de ativá-lo em produção.

Pode fazer sentido coletar perfis periodicamente. Em um sistema com muitas réplicas do mesmo processo, uma opção prudente é escolher uma réplica aleatória a cada rodada. Selecione um processo de produção, colete o perfil durante X segundos a cada Y segundos, salve os resultados para visualizar e analisar e repita periodicamente. Você pode examinar os resultados à mão, de forma automática ou combinando as duas abordagens. Como a coleta de um perfil pode interferir em outro, a recomendação é coletar um por vez.

**Quais são as melhores formas de visualizar os perfis?**

Com [`go tool pprof`](https://github.com/google/pprof/blob/master/doc/README.md), as ferramentas de Go oferecem visualizações em texto, em grafo e no formato [callgrind](http://valgrind.org/docs/manual/cl-manual.html). Veja essas opções em uso no artigo [Profiling de programas Go](https://go.dev/blog/profiling-go-programs).

![Saída de texto do pprof com as funções ordenadas pelo custo](./biblioteca/go/images/diagnostics/pprof-text.png)

Listagem em texto das chamadas mais caras.

![Grafo das funções e do custo das chamadas entre elas](./biblioteca/go/images/diagnostics/pprof-dot.png)

Visualização em grafo das chamadas mais caras.

A visualização *weblist* mostra os trechos de maior custo linha por linha numa página HTML. No exemplo a seguir, `runtime.concatstrings` consome 530 milissegundos. A listagem detalha o custo de cada linha.

![Visualização weblist com as medições ao lado das linhas do código-fonte](./biblioteca/go/images/diagnostics/pprof-weblist.png)

Visualização das chamadas mais caras em weblist.

Outra maneira de explorar os perfis é o [flame graph](http://www.brendangregg.com/flamegraphs.html). Ele permite navegar por uma cadeia específica de chamadas e ampliar ou reduzir a visualização para examinar trechos do código. O [projeto original do pprof](https://github.com/google/pprof) oferece suporte a flame graphs.

![Flame graph que permite comparar os caminhos de execução pelo espaço ocupado](./biblioteca/go/images/diagnostics/flame.png)

O flame graph ajuda a localizar os caminhos de execução mais caros.

**Estou limitado aos perfis que já vêm prontos?**

Além dos perfis do runtime, você pode criar perfis próprios com [`pprof.Profile`](https://go.dev/pkg/runtime/pprof/#Profile) e examiná-los com as ferramentas que já existem.

**Posso disponibilizar os handlers do profiler, como `/debug/pprof/...`, em outro caminho e outra porta?**

Sim. O pacote `net/http/pprof` registra seus handlers automaticamente no mux padrão. Você também pode fazer o registro por conta própria usando os handlers que o pacote exporta.

Neste exemplo, o handler `pprof.Profile` fica na porta `:7777` e no caminho `/custom_debug_path/profile`.

```go
package main

import (
	"log"
	"net/http"
	"net/http/pprof"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/custom_debug_path/profile", pprof.Profile)
	log.Fatal(http.ListenAndServe(":7777", mux))
}
```

<!-- fala: O programa cria um mux exclusivo, associa o caminho personalizado à função Profile do pprof e inicia um servidor HTTP na porta sete mil setecentos e setenta e sete. -->

> **Nota do Caderno.** O endereço `:7777` do exemplo escuta em todas as interfaces disponíveis. Para praticar só na sua máquina, use `127.0.0.1:7777`. Mantenha dados de diagnóstico restritos ao ambiente de análise.

<a name="tracing"></a>
## Tracing

Tracing é uma forma de instrumentar o código para analisar a latência durante todo o ciclo de uma cadeia de chamadas. O Go oferece o pacote [`golang.org/x/net/trace`](https://godoc.org/golang.org/x/net/trace) como um backend mínimo de tracing por nó Go, junto de uma pequena biblioteca de instrumentação com um painel simples. O Go também oferece um rastreador de execução para registrar eventos do runtime durante um intervalo de tempo.

Com tracing você pode fazer o seguinte.

- Instrumentar e analisar a latência da aplicação em um processo Go.

- Medir o custo de chamadas específicas dentro de uma cadeia longa.

- Identificar oportunidades de melhorar o uso dos recursos e o desempenho. Sem os dados de tracing, nem sempre os gargalos são óbvios.

Em sistemas monolíticos, é relativamente fácil coletar dados de diagnóstico dos componentes de um programa. Todos os módulos ficam em um processo e compartilham recursos para registrar logs, erros e outras informações. Quando o sistema passa a ter vários processos e se torna distribuído, fica mais difícil seguir uma chamada desde o servidor web que a recebe, passando por todos os backends, até a resposta chegar à pessoa que fez a requisição. É aí que o tracing distribuído tem um papel importante na instrumentação e na análise dos sistemas em produção.

O *tracing distribuído* instrumenta o código para analisar a latência durante toda a vida de uma requisição. Quando o sistema é distribuído e as ferramentas convencionais de profiling e depuração não acompanham a escala, você pode recorrer às ferramentas de tracing distribuído para analisar o desempenho das requisições de usuários e das chamadas remotas, ou RPCs.

O tracing distribuído permite as seguintes análises.

- Instrumentar e levantar o perfil da latência da aplicação em um sistema grande.

- Acompanhar todas as RPCs durante uma requisição e enxergar problemas de integração que aparecem apenas em produção.

- Descobrir melhorias de desempenho que podem ser aplicadas aos sistemas. Muitos gargalos só ficam evidentes depois de coletar traces.

No ecossistema Go há bibliotecas de tracing distribuído específicas para cada sistema de tracing e outras independentes do backend escolhido.

**Há uma maneira de interceptar automaticamente cada chamada de função e criar traces?**

O Go não oferece um mecanismo automático para interceptar todas as chamadas de função e criar *spans*, os trechos que compõem o trace. É preciso instrumentar o código para criar, encerrar e anotar esses spans.

**Como propagar os headers de tracing nas bibliotecas Go?**

Você pode propagar identificadores e tags de trace no [`context.Context`](https://go.dev/pkg/context#Context). O texto original observa que ainda não havia uma chave canônica de trace ou uma representação comum dos headers em toda a indústria. Cada fornecedor de tracing é responsável por disponibilizar utilitários de propagação nas bibliotecas Go que oferece.

**Que outros eventos de baixo nível da biblioteca padrão ou do runtime podem entrar em um trace?**

A biblioteca padrão e o runtime vêm expondo APIs adicionais para notificar os programas sobre eventos internos de baixo nível. Por exemplo, [`httptrace.ClientTrace`](https://go.dev/pkg/net/http/httptrace#ClientTrace) permite acompanhar esses eventos durante uma requisição de saída. O guia registra o trabalho para obter eventos de baixo nível pelo rastreador de execução do runtime e para permitir que os usuários definam e gravem eventos próprios.

<a name="debugging"></a>
## Debugging

Depurar é investigar por que o programa se comporta de maneira inesperada. Um depurador permite entender o fluxo de execução e o estado atual do programa. Há vários estilos de depuração. Nesta seção vamos tratar de conectar o depurador a um programa e de depurar a partir de um *core dump*.

Quem programa em Go costuma usar os seguintes depuradores.

- [Delve](https://github.com/go-delve/delve) é um depurador para a linguagem Go, com suporte aos conceitos do runtime e aos tipos predefinidos. O projeto busca oferecer uma ferramenta completa e confiável para depurar programas Go.

- [GDB](https://go.dev/doc/gdb) tem suporte tanto pelo compilador padrão de Go quanto pelo gccgo. A gestão das pilhas, as threads e o runtime diferem do modelo de execução esperado pelo GDB a ponto de confundir o depurador, mesmo em programas compilados com gccgo. Você pode usá-lo em Go, mas precisa levar em conta que ele pode apresentar resultados confusos.

**Os depuradores funcionam bem com programas Go?**

O compilador `gc` faz otimizações como incorporar o corpo de uma função no ponto de chamada, o *inlining*, e manter variáveis em registradores. Às vezes isso dificulta o trabalho dos depuradores. Há um esforço para melhorar as informações DWARF geradas para binários otimizados. Até que as melhorias estejam disponíveis, o guia recomenda desativar as otimizações na compilação do código que vai ser depurado. Este comando compila um pacote sem as otimizações do compilador.

```console
$ go build -gcflags=all="-N -l"
```

<!-- fala: O comando go build repassa duas opções para todos os pacotes. A primeira desativa otimizações e a segunda desativa o inlining de funções. -->

Como parte dessas melhorias, o Go 1.10 introduziu a opção de compilador `-dwarflocationlists`. Com ela, o compilador acrescenta listas de localização que ajudam o depurador a trabalhar com binários otimizados. O comando a seguir compila um pacote com otimizações e com as listas de localização DWARF.

```console
$ go build -gcflags="-dwarflocationlists=true"
```

<!-- fala: O segundo comando mantém as otimizações e pede a inclusão de listas de localização DWARF para a depuração. -->

**Qual interface de depuração é recomendada?**

Delve e GDB oferecem interfaces de linha de comando. A maioria das integrações de editor e IDEs também oferece interfaces próprias para a depuração.

**É possível fazer uma análise após o encerramento de um programa Go?**

Um arquivo de *core dump* contém uma cópia da memória de um processo em execução e o estado desse processo. Serve principalmente para investigar o programa depois que ele termina, mas também ajuda a entender o estado dele enquanto ainda está rodando. Essas duas possibilidades tornam a depuração de core dumps útil para analisar serviços de produção e entender incidentes depois que acontecem. Dá para obter arquivos de core de programas Go e depurá-los com Delve ou GDB. Veja o passo a passo em [Depuração de core dumps](https://go.dev/wiki/CoreDumpDebugging).

<a name="runtime"></a>
## Estatísticas e eventos do runtime

O runtime oferece estatísticas e relatórios de eventos internos para ajudar a diagnosticar problemas de desempenho e uso de recursos nesse nível.

Acompanhar essas estatísticas ajuda a entender a saúde e o desempenho geral dos programas Go. Estes são alguns dos indicadores e estados observados com frequência.

- [`runtime.ReadMemStats`](https://go.dev/pkg/runtime/#ReadMemStats) informa métricas sobre alocação no heap e coleta de lixo. As estatísticas de memória ajudam a acompanhar o consumo do processo, avaliar se ele aproveita bem a memória e detectar vazamentos.

- [`debug.ReadGCStats`](https://go.dev/pkg/runtime/debug/#ReadGCStats) lê as estatísticas da coleta de lixo. Ajuda a medir o custo das pausas do garbage collector. Também informa uma linha do tempo das pausas e os percentis de duração delas.

- [`debug.Stack`](https://go.dev/pkg/runtime/debug/#Stack) devolve a pilha de chamadas atual. As pilhas são úteis para entender quantas goroutines estão executando, o que fazem e se estão bloqueadas.

- [`debug.WriteHeapDump`](https://go.dev/pkg/runtime/debug/#WriteHeapDump) suspende a execução de todas as goroutines e permite gravar o heap em um arquivo. Um *heap dump* é um retrato da memória de um processo Go em dado instante. Inclui os objetos alocados, as goroutines, os finalizadores e outros dados.

- [`runtime.NumGoroutine`](https://go.dev/pkg/runtime#NumGoroutine) devolve a quantidade atual de goroutines. Você pode observar esse valor para descobrir se há goroutines suficientes em uso ou se elas estão se acumulando sem terminar.

> **Nota do Caderno.** `debug.Stack()` mostra a pilha da goroutine que o chamou. Para examinar todas as pilhas, consulte o perfil `goroutine` mencionado no início da página.

<a name="execution-tracer"></a>
### Rastreador de execução

O Go inclui um rastreador de execução para capturar uma grande variedade de eventos do runtime. Ele coleta informações sobre escalonamento, chamadas de sistema, coletas de lixo, tamanho do heap e outros eventos. Você pode visualizá-las com `go tool trace`. O rastreador ajuda a detectar problemas de latência e utilização. É possível examinar o uso da CPU e os momentos em que operações de rede ou chamadas de sistema provocam a interrupção da execução de goroutines.

O rastreador é útil para os seguintes objetivos.

- Entender como as goroutines executam.

- Compreender eventos fundamentais do runtime, como os ciclos do garbage collector.

- Identificar trechos em que a execução tira pouco proveito do paralelismo.

Ele tem limitações para localizar trechos de custo concentrado, por exemplo, para descobrir a causa de consumo excessivo de memória ou CPU. Para investigar esses casos, comece com ferramentas de profiling.

![Linha do tempo do rastreador mostrando trabalho paralelo que passa a executar em série](./biblioteca/go/images/diagnostics/tracer-lock.png)

Na visualização acima do `go tool trace`, a execução começa bem e depois passa a acontecer em série. Isso sugere que a disputa por um lock de acesso a um recurso compartilhado pode estar criando um gargalo.

Veja como coletar e analisar traces do runtime em [`go tool trace`](https://go.dev/cmd/trace/).

<a name="godebug"></a>
### GODEBUG

O runtime também emite eventos e informações quando a variável de ambiente [`GODEBUG`](https://go.dev/pkg/runtime/#hdr-Environment_Variables) está configurada para isso.

- `GODEBUG=gctrace=1` imprime os eventos de cada coleta de lixo, incluindo um resumo da quantidade de memória recolhida e da duração da pausa.

- `GODEBUG=inittrace=1` imprime um resumo do tempo de execução e da alocação de memória do trabalho de inicialização de pacotes já concluído.

- `GODEBUG=schedtrace=X` imprime eventos de escalonamento a cada X milissegundos.

A variável de ambiente `GODEBUG` também permite desativar o uso de extensões do conjunto de instruções na biblioteca padrão e no runtime.

- `GODEBUG=cpu.all=off` desativa todas as extensões opcionais do conjunto de instruções.

- `GODEBUG=cpu.extension=off` desativa as instruções da extensão especificada. Substitua `extension` pelo nome da extensão em minúsculas, como `sse41` ou `avx`.
