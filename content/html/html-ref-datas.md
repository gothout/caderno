Para um compromisso local, vinte horas pode bastar. Para uma transmissão, o servidor precisa de uma referência de fuso. O formato que aparece no controle e a string que chega ao programa também podem ser diferentes.

## Entradas válidas

| Informação | Exemplo |
| --- | --- |
| Mês | `2026-09` |
| Semana ISO | `2026-W38` |
| Dia | `2026-09-15` |
| Hora com segundos | `20:30:05` |
| Dia e hora locais | `2026-09-15T20:30` |
| Instante com deslocamento | `2026-09-15T20:30:00-03:00` |
| Duração de uma hora e meia | `PT1H30M` |

Um campo `datetime-local` não traz o deslocamento. Se a reunião envolve pessoas de várias cidades, combine a escolha com uma zona como `America/Sao_Paulo`. Para um aniversário, preserve o dia de calendário. Convertê-lo em um instante e depois mudar de fuso pode alterar a data exibida.

## Um valor para ler e outro para processar

```html
<p>Próxima revisão <time datetime="2026-09-15">15 de setembro</time></p>
<p>Curso <data value="go-01">Primeiros passos em Go</data></p>
<label>Conclusão <progress max="10" value="3">30%</progress></label>
<label>Ocupação <meter min="0" max="20" value="14">14 vagas usadas</meter></label>
<output for="dias minutos">100 minutos por semana</output>
```

`time` identifica uma data, hora ou duração. `data` associa outro tipo de valor ao texto. Use `progress` para uma tarefa em andamento e retire `value` quando ainda não souber o total concluído. `meter` representa uma medição em escala conhecida. `output` comunica o resultado de um cálculo e pode citar no atributo `for` os controles que participaram dele.
