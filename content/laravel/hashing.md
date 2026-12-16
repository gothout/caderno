<a name="introduction"></a>
## Guardar uma senha de forma verificável

Ao receber uma senha no cadastro, a aplicação precisa verificar tentativas futuras. O pacote `hash` usa bcrypt para gerar uma representação de verificação. Ela inclui parâmetros da operação e um valor aleatório, de modo que a mesma senha pode produzir hashes diferentes.

[Autenticação](authentication.md)

<a name="configuration"></a>
## Custo do bcrypt

`BCRYPT_ROUNDS` controla o trabalho de cálculo. Na versão estudada, o padrão é 12. Cada aumento de uma unidade dobra aproximadamente o custo. Meça o impacto no tempo de login do servidor. Testes com `laraveltest.New` usam custo 4 para executar rapidamente.

```ini
BCRYPT_ROUNDS=12
```

[Testes](testing.md)

<a name="basic-usage"></a>
## Da criação à conferência

Acompanhe dois momentos. No cadastro, o formulário entrega uma senha e o código grava o hash. No próximo acesso, a senha digitada é verificada contra o hash armazenado.

<a name="hashing-passwords"></a>
### Gerar com hash.Make

Passe o contexto e o texto recebido a `hash.Make`. Trate o erro antes de preencher o model. O exemplo aplica a configuração de custo da aplicação ao criar a conta.

```go
package registrations

import (
	"github.com/laravel/go-framework/hash"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/validation"
	"github.com/laravel/go-framework/validation/rule"
	"github.com/laravel/go-framework/web"

	"app/models"
)

type SignUp struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (SignUp) Rules() validation.Rules {
	return validation.Rules{
		"name":     {rule.Required, rule.Max(255)},
		"email":    {rule.Required, rule.Email},
		"password": {rule.Required, rule.Min(8), rule.Max(72), rule.Confirmed},
	}
}

func Store(r *web.Request) *web.Response {
	var form SignUp
	if err := r.Validate(&form); err != nil {
		return web.Fail(err)
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{Name: form.Name, Email: form.Email, Password: hashed}
	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	return web.Redirect("/login")
}
```

[Carga inicial de dados](seeding.md) · [Console](console.md) · [Filas](queues.md)

<a name="password-length"></a>
#### Limite do bcrypt

`hash.Make` rejeita senhas acima de 72 bytes com `hash.ErrTooLong`. O erro corresponde a HTTP 422. No formulário, a documentação recomenda `rule.Max(72)`. Lembre que um caractere acentuado pode ocupar mais de um byte em UTF-8. Trate também a falha devolvida pelo próprio hasher.

<a name="storing-hashes"></a>
### Armazenar o resultado

A coluna recebe o hash como texto. Mantenha o campo com `json:"-"` para excluí-lo das respostas, inclusive quando o model inteiro for enviado à interface.

```go
Password string `json:"-"`
```

<a name="verifying-that-a-password-matches-a-hash"></a>
### Verificar uma senha

`hash.Check` recebe a senha apresentada e a representação armazenada. A comparação devolve um booleano. Para o fluxo de login, `auth.Attempt` coordena a busca, a conferência e a abertura da sessão.

```go
import "github.com/laravel/go-framework/hash"

if hash.Check(form.Password, user.Password) {
	// The passwords match...
}
```

[Autenticação](authentication.md#attempting-a-login)

<a name="determining-if-a-password-needs-to-be-rehashed"></a>
### Atualizar o custo de hashes antigos

Alterar a configuração afeta os hashes criados dali em diante. Após confirmar a senha, consulte `hash.NeedsRehash` e gere uma versão atualizada se necessário. `auth.Attempt` já executa essa etapa no login. A troca do hash também invalida acessos anteriores em outros dispositivos.

```go
import (
	"github.com/laravel/go-framework/db"
	"github.com/laravel/go-framework/hash"
	"github.com/laravel/go-framework/model"
	"github.com/laravel/go-framework/web"
)

if hash.Check(form.Password, user.Password) {
	if hash.NeedsRehash(r, user.Password) {
		hashed, err := hash.Make(r, form.Password)
		if err != nil {
			return web.Fail(err)
		}

		if err := model.Update(r, &user, db.Values{"password": hashed}); err != nil {
			return web.Fail(err)
		}
	}

	// Log the user in...
}
```

[Autenticação](authentication.md#changing-a-password)
