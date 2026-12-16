<a name="introduction"></a>
## Uma interface para os arquivos da aplicação

Uma foto de perfil, uma fatura e um relatório têm necessidades diferentes. O pacote `storage` permite ler e escrever usando caminhos relativos a um disco configurado. Um mesmo handler pode trabalhar com uma pasta local durante o desenvolvimento e com um bucket compatível com S3 no servidor.

<a name="configuration"></a>
## Configurar os discos

Escolha o disco padrão em `FILESYSTEM_DISK`. O disco `local` guarda arquivos em `storage/app/private`. O disco `public` usa `storage/app/public` e expõe os arquivos pelo caminho `/storage`. Definir `AWS_BUCKET` habilita o disco `s3`. Acrescente outros discos em `cfg.Filesystems.Disks`. A raiz de um disco local pode ser relativa à pasta da aplicação.

```go
// bootstrap/app.go
func configure(cfg *config.Config, env *config.Env) {
	cfg.Filesystems.Disks["documents"] = config.LocalDisk{Root: "storage/app/documents"}
}
```

<a name="the-public-disk"></a>
### Arquivos públicos

Um avatar salvo como `avatars/1.png` no disco público pode ser aberto em `/storage/avatars/1.png`. Qualquer pessoa que conheça o endereço pode baixá-lo. Reserve o disco privado para documentos pessoais. Em um disco próprio, `Mount` define o caminho servido e `Public` habilita o acesso público. Confira as rotas registradas com `route:list`.

```go
cfg.Filesystems.Disks["images"] = config.LocalDisk{Root: "storage/app/images", Mount: "/images", Public: true}

cfg.Filesystems.Disks["documents"] = config.LocalDisk{Root: "storage/app/documents", Mount: "/documents"}
```

<a name="laravel-cloud-object-storage"></a>
### Armazenamento no Laravel Cloud

As instâncias da aplicação têm discos locais separados e uma nova publicação começa com disco novo. Para preservar arquivos de usuários, use um bucket de armazenamento de objetos. Configure o disco com os dados do painel. Em um bucket privado, deixe a URL pública de fora.

```go
cfg.Filesystems.Disks["avatars"] = config.CloudDisk{
	Bucket:   "avatars",
	Endpoint: env.String("CLOUD_BUCKET_ENDPOINT", ""),
	URL:      "https://avatars.laravel.cloud",
	Credentials: config.AWSCredentials{
		AccessKeyID:     env.String("CLOUD_BUCKET_KEY", ""),
		SecretAccessKey: env.String("CLOUD_BUCKET_SECRET", ""),
	},
}
```

<a name="s3-compatible-disks"></a>
### Serviços compatíveis com S3

Informe o bucket, a região e a configuração de acesso pelas variáveis `AWS_`. O Laravel assina as chamadas à API do S3. Para outro provedor, ajuste `AWS_ENDPOINT` e, se necessário, `AWS_USE_PATH_STYLE_ENDPOINT`. `AWS_URL` controla o endereço público usado na geração de links.

O exemplo de armazenamento alternativo mostra como especificar outro endpoint. Quando duas áreas usam buckets diferentes, declare discos separados com `config.S3Disk` e leia as opções do ambiente em `configure`.

```ini
FILESYSTEM_DISK=s3

AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=your-bucket
```

```ini
AWS_ENDPOINT=https://objects.example.com
AWS_USE_PATH_STYLE_ENDPOINT=true
AWS_URL=https://cdn.example.com
```

```go
cfg.Filesystems.Disks["documents"] = config.S3Disk{
	Bucket: "acme-documents",
	Region: "eu-west-1",
	URL:    "https://documents.example.com",
	Credentials: config.AWSCredentials{
		AccessKeyID:     env.String("DOCUMENTS_ACCESS_KEY_ID", ""),
		SecretAccessKey: env.String("DOCUMENTS_SECRET_ACCESS_KEY", ""),
	},
}
```

<a name="aws-credentials"></a>
#### Credenciais da AWS

Na AWS, uma função IAM atribuída ao servidor permite obter credenciais temporárias renováveis. O Laravel também consulta variáveis de ambiente e o perfil indicado por `AWS_PROFILE`. Em desenvolvimento, verifique se a sessão do perfil continua válida. A falta de credenciais gera erro ao usar o disco, permitindo iniciar a aplicação em máquinas que não usam S3.

```ini
AWS_PROFILE=acme-staging
AWS_BUCKET=acme-staging-uploads
```

<a name="read-through-disks"></a>
### Migrar arquivos aos poucos

Um disco de leitura com alternativa consulta primeiro o destino novo e procura no disco antigo quando o arquivo ainda não chegou. As gravações vão para o novo. Uma leitura bem-sucedida do antigo normalmente copia o arquivo para o destino. `PromoteRequired` exige essa cópia e `PromoteNever` a desativa.

Excluir remove a entrada dos dois lados. Listar uma pasta mostra apenas o destino principal. Para avaliar se a migração terminou, confira também o disco de origem.

```go
cfg.Filesystems.Disks["uploads"] = config.ReadThroughDisk{Primary: "s3", Fallback: "local"}
```

<a name="obtaining-disk-instances"></a>
## Selecionar o disco

As funções de `storage` trabalham com o disco padrão e recebem o contexto da operação. Use `storage.Use` para indicar outro disco. Para passar a instância adiante, obtenha `storage.From(ctx)` e selecione o disco pelo nome com `Disk`. Um caminho como `reports/monthly.csv` sempre parte da raiz configurada para aquele disco.

```go
package reports

import (
	"github.com/laravel/go-framework/storage"
	"github.com/laravel/go-framework/web"
)

func Store(r *web.Request) *web.Response {
	err := storage.Put(r, "reports/monthly.csv", []byte("name,total\nTaylor,42\n"))
	if err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

```go
err := storage.Use("s3").Put(r, "reports/monthly.csv", []byte("name,total\nTaylor,42\n"))
```

<a name="on-demand-disks"></a>
### Criar um disco sob demanda

Um comando pode receber uma pasta para processar somente naquela execução. Use `Build` com essa configuração em `storage.From(ctx)`. Um disco local criado assim não ganha uma rota pública nem gera endereços próprios. O handler ainda pode oferecer o arquivo como download.

```go
imports, err := storage.From(ctx).Build(config.LocalDisk{Root: "/var/imports"})
if err != nil {
	return err
}

orders, err := imports.Get(ctx, "orders.csv")
```

<a name="retrieving-files"></a>
## Ler e interpretar o conteúdo

`Get` devolve os bytes e `JSON` preenche um valor Go. Ambos carregam o arquivo inteiro na memória e recusam mais de 8 MiB por padrão. Trate `storage.ErrTooLarge` e escolha `GetWithLimit` ou uma leitura em fluxo conforme a necessidade.

Use `Exists` e `Missing` para consultar a presença do arquivo. Se a pessoa solicitar um arquivo inexistente, reconheça `fs.ErrNotExist` e devolva 404. A interface `fs.FS` também pode ler o disco, mas em um handler prefira as funções que respeitam o contexto da requisição.

```go
type Settings struct {
	Theme         string `json:"theme"`
	Notifications bool   `json:"notifications"`
}

contents, err := storage.Get(r, "reports/monthly.csv")

var settings Settings
err = storage.JSON(r, "settings.json", &settings)
```

```go
contents, err := storage.GetWithLimit(r, "exports/orders.csv", 32<<20)
```

```go
exists, err := storage.Exists(r, "reports/monthly.csv")
```

```go
package reports

import (
	"errors"
	"io/fs"
	"net/http"

	"github.com/laravel/go-framework/storage"
	"github.com/laravel/go-framework/web"
)

func Show(r *web.Request) *web.Response {
	contents, err := storage.Get(r, "reports/"+r.PathValue("name"))
	if errors.Is(err, fs.ErrNotExist) {
		return web.Abort(http.StatusNotFound)
	}
	if err != nil {
		return web.Fail(err)
	}

	return web.Text(string(contents))
}
```

<a name="downloading-files"></a>
### Baixar ou abrir no navegador

`web.DiskDownload` orienta o navegador a salvar o arquivo. Você pode sugerir um nome ou deixar que ele use o último segmento do caminho. `web.DiskFile` permite abrir o conteúdo, por exemplo um PDF. As respostas permitem pedidos de intervalos para retomar downloads ou avançar em um vídeo.

```go
package invoices

import (
	"fmt"

	"github.com/laravel/go-framework/storage"
	"github.com/laravel/go-framework/web"
)

func Download(r *web.Request) *web.Response {
	// Check that the user may see the invoice...

	return web.DiskDownload(storage.From(r), fmt.Sprintf("invoices/%s.pdf", r.PathValue("invoice")), "Invoice.pdf")
}
```

<a name="file-urls"></a>
### Endereços públicos

Use `URL` para obter o endereço de uma imagem em um disco que ofereça acesso público. No S3, confira o domínio indicado em `AWS_URL` e as permissões do objeto. Se o disco não oferecer essa operação, trate `errors.ErrUnsupported` e escolha uma rota de download autenticada.

```go
link, err := storage.Use("public").URL(r, "avatars/1.png")
```

<a name="temporary-urls"></a>
### Links temporários

Autorize a pessoa antes de entregar uma URL temporária. Qualquer pessoa que receba o link poderá usá-lo até o vencimento. Em disco local, o Laravel usa a chave da aplicação e exige uma rota montada. No S3 e no Laravel Cloud, o acesso direto ao bucket pode durar até uma semana.

`TemporaryUploadURL` fornece endereço, método e cabeçalhos para envio direto. O cliente deve respeitar os valores recebidos. Em disco local, o envio conta para o limite de uploads, inicialmente 16 MiB.

```go
link, err := storage.TemporaryURL(r, "invoices/1.pdf", 5*time.Minute)
```

```go
upload, err := storage.TemporaryUploadURL(r, "incoming/video.mp4", 5*time.Minute)
if err != nil {
	return web.Fail(err)
}

return web.JSON(map[string]any{"url": upload.URL, "method": upload.Method, "headers": upload.Header})
```

<a name="file-metadata"></a>
### Consultar detalhes

`Size`, `LastModified` e `MimeType` obtêm detalhes individuais. Para reunir tamanho, tipo e data em uma chamada, use `Metadata`. Um tipo MIME registrado não comprova o conteúdo de um arquivo. Valide os bytes antes de processar um upload.

```go
size, err := storage.Size(r, "reports/monthly.csv")

modified, err := storage.LastModified(r, "reports/monthly.csv")

mimeType, err := storage.MimeType(r, "reports/monthly.csv")
```

```go
metadata, err := storage.From(r).Metadata(r, "reports/monthly.csv")
```

<a name="storing-files"></a>
## Gravar e substituir

`Put` grava o conteúdo no caminho informado. Se já existir um arquivo ali, ele será substituído. Para preservar versões de um relatório, inclua no caminho um identificador da execução em vez de reutilizar o mesmo nome.

```go
err := storage.Put(r, "reports/monthly.csv", []byte("name,total\nTaylor,42\n"))
```

<a name="streaming-large-files"></a>
### Trabalhar com arquivos grandes

Uma exportação extensa pode ultrapassar a memória disponível. Passe um `io.Reader` a `WriteStream` para gravar os dados conforme chegam. Para importar uma planilha, abra `ReadStream` e conecte o resultado a `csv.NewReader`. Trate os erros durante a leitura e feche o arquivo quando terminar.

```go
package commands

import (
	"context"
	"net/http"

	"github.com/laravel/go-framework/httpclient"
	"github.com/laravel/go-framework/storage"
)

func importOrders(ctx context.Context) error {
	res, err := httpclient.EnsureSuccessful().Stream(ctx, http.MethodGet, "https://partner.example.com/exports/orders.csv")
	if err != nil {
		return err
	}
	defer res.Body.Close()

	return storage.Use("s3").WriteStream(ctx, "exports/orders.csv", res.Body)
}
```

```go
file, err := storage.ReadStream(ctx, "exports/orders.csv")
if err != nil {
	return err
}
defer file.Close()

orders := csv.NewReader(file)

// Read each order...
```

<a name="copying-and-moving-files"></a>
### Copiar e mover

`Copy` e `Move` atuam no mesmo disco. `CopyToDisk` e `MoveToDisk` aceitam outro destino. Um caminho de destino vazio preserva o caminho original. Ao mover entre discos, a cópia vem antes da exclusão. Se a cópia falhar, o arquivo de origem permanece.

```go
err := storage.Copy(r, "reports/annual.pdf", "archive/annual.pdf")

err = storage.CopyToDisk(r, "reports/annual.pdf", storage.Use("s3"), "")
err = storage.Use("local").MoveToDisk(r, "reports/annual.pdf", storage.Use("s3"), "archive/annual.pdf")
```

<a name="file-uploads"></a>
### Receber um upload

Declare um campo `*web.Upload` na estrutura validada e confira as regras de formato e tamanho. `Store` salva o arquivo em um diretório com nome gerado. Guarde o caminho retornado no cadastro. Para um nome definido pela aplicação, use `StoreAs`.

No exemplo de avatar, combine o identificador autorizado com uma extensão adequada ao conteúdo. Evite usar o nome fornecido pelo navegador como destino, pois pessoas diferentes poderiam sobrescrever o mesmo arquivo.

```go
package avatars

import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/storage"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type UpdateAvatar struct {
	Avatar *web.Upload `json:"avatar"`
}

func (UpdateAvatar) Rules() validation.Rules {
	return validation.Rules{
		"avatar": {rule.Required, rule.Image, rule.Max(2048)},
	}
}

func Update(r *web.Request) *web.Response {
	var form UpdateAvatar
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	path, err := form.Avatar.Store(r, storage.Use("public"), "avatars")
	if err != nil {
		return web.Fail(err)
	}

	user := r.User[models.User]()
	if err := model.Update(r, user, db.Values{"avatar_path": path}); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

```go
import (
	"fmt"
	"net/http"

	"github.com/laravel/go-framework/storage"
	"github.com/laravel/go-framework/web"
)

func UpdateFor(r *web.Request) *web.Response {
	// Check that the visitor may change this user's avatar...

	id, err := r.PathInt("user")
	if err != nil {
		return web.Abort(http.StatusNotFound)
	}
	var form UpdateAvatar
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	name := fmt.Sprintf("%d.%s", id, form.Avatar.Extension())
	if _, err := form.Avatar.StoreAs(r, storage.Use("public"), "avatars", name); err != nil {
		return web.Fail(err)
	}

	return web.Back()
}
```

<a name="deleting-files"></a>
## Excluir um arquivo

`Delete` também considera bem-sucedido o pedido de remoção de um arquivo que já não existe. Isso facilita repetir uma limpeza interrompida. Verifique a autorização e o caminho antes de chamar a operação.

```go
err := storage.Delete(r, "avatars/1.png")
```

<a name="directories"></a>
## Percorrer diretórios

`Files` e `Directories` listam o nível atual. `AllFiles` e `AllDirectories` percorrem também os subdiretórios. Use `MakeDirectory` para criar e `DirectoryExists` para verificar uma pasta. Antes de chamar `DeleteDirectory`, revise o caminho e a lista de arquivos, pois a operação inclui o conteúdo inteiro.

```go
for path, err := range storage.Files(r, "reports") {
	if err != nil {
		return web.Fail(err)
	}
	// ...
}
```

```go
err := storage.MakeDirectory(r, "reports/2026")

exists, err := storage.DirectoryExists(r, "reports/2026")

err = storage.DeleteDirectory(r, "reports/2025")
```

<a name="testing"></a>
## Testar uploads sem arquivos reais

Com `laraveltest.FakeDisk`, substitua o disco escolhido por uma pasta temporária vazia, mesmo que ele aponte para o S3 em produção. Depois do envio de teste, confira o caminho, o conteúdo e os arquivos que deveriam estar ausentes usando `client.Disk`. Inclua um caso com uma imagem inválida.

```go
package feature_test

import (
	"os"
	"testing"

	"github.com/laravel/go-framework/laraveltest"
	"github.com/laravel/go-framework/webtest"

	"app/tests"
)

func TestUsersCanUploadAnAvatar(t *testing.T) {
	client := tests.New(t, laraveltest.FakeDisk("public"))

	avatar, err := os.ReadFile("testdata/avatar.png")
	if err != nil {
		t.Fatal(err)
	}

	client.Upload("/users/1/avatar", nil, webtest.File{Field: "avatar", Name: "avatar.png", Content: avatar})

	client.Disk("public").AssertExists("avatars/1.png")
}
```
