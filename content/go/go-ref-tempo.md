Vinte e quatro horas representam uma duração. Amanhã às oito da manhã é um compromisso com o calendário local. A distinção se torna visível quando as regras de um fuso alteram o relógio. Vamos armazenar um instante, preparar a próxima revisão e exibir os dois em formatos diferentes.

## Leia uma data com fuso explícito

```go
package main

import (
    "fmt"
    "log"
    "time"
    _ "time/tzdata"
)

func main() {
    local, err := time.LoadLocation("America/Sao_Paulo")
    if err != nil { log.Fatal(err) }
    inicio, err := time.ParseInLocation(
        "02/01/2006 15:04", "07/05/2026 08:00", local,
    )
    if err != nil { log.Fatal(err) }

    revisao := inicio.AddDate(0, 0, 1)
    fim := inicio.Add(25 * time.Minute)
    fmt.Println(inicio.UTC().Format(time.RFC3339))
    fmt.Println(revisao.Format("02/01/2006 15:04"))
    fmt.Println(fim.Sub(inicio))
}
```

[time](https://pkg.go.dev/time@go1.27.4) usa uma data de referência para descrever formatos. `02` representa o dia do mês, `01` o mês, `2006` o ano e `15:04` a hora de 24 horas com minutos. A segunda linha imprime `08/05/2026 08:00` e a última mostra `25m0s`.

O import de [time/tzdata](https://pkg.go.dev/time/tzdata@go1.27.4) incorpora ao executável os dados de fuso usados como alternativa quando o ambiente não os fornece. Ele aumenta o tamanho do binário e pode ser útil em imagens mínimas de containers. Datas salvas com apenas um deslocamento, como `-03:00`, não identificam todas as regras históricas e futuras de uma região.

## Meça o tempo transcorrido

Para medir uma operação, guarde `inicio := time.Now()` e depois use `time.Since(inicio)`. Valores obtidos com `Now` podem carregar também uma leitura monotônica, adequada a durações dentro do mesmo processo. A representação em JSON não preserva essa leitura. Para comparar instantes use `a.Equal(b)`, que leva em conta a equivalência temporal mesmo quando as localizações diferem.

`time.NewTimer` agenda uma entrega. `time.NewTicker` solicita uma sequência periódica. Se o consumidor for lento, um ticker pode ajustar o ritmo ou descartar eventos. Use `Stop` ao encerrar a atividade e um canal de cancelamento para fazer o laço terminar.

## Exercício resolvido

Qual duração usar para uma sessão de uma hora e meia? `time.ParseDuration("1h30m")` devolve noventa minutos e um erro nulo. O formato aceita unidades de duração, não datas de calendário. Para marcar o mesmo dia do próximo mês, estude `AddDate` e defina o tratamento de meses com menos dias.
