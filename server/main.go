package main

import (
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/crypt"
	"go.laravel.com/routing"
	"go.laravel.com/web"
)

func main() {
	addr := flag.String("addr", "127.0.0.1:8000", "endereço e porta HTTP")
	dist := flag.String("dist", "../dist", "diretório gerado pelo Vite")
	flag.Parse()
	if err := serve(*addr, *dist); err != nil {
		log.Fatal(err)
	}
}

func serve(addr, dist string) error {
	root, err := os.OpenRoot(dist)
	if err != nil {
		return fmt.Errorf("abra a pasta server/ e confira se rodou npm run build na raiz do projeto: %w", err)
	}
	defer root.Close()
	app, err := newApp(root)
	if err != nil {
		return err
	}
	defer app.Close()

	server := &http.Server{
		Addr:              addr,
		Handler:           app,
		ReadHeaderTimeout: 10 * time.Second,
		IdleTimeout:       90 * time.Second,
	}
	log.Printf("Caderno em http://%s/", addr)
	return server.ListenAndServe()
}

func newApp(root *os.Root) (*laravel.App, error) {
	if info, err := root.Stat("index.html"); err != nil || !info.Mode().IsRegular() {
		return nil, fmt.Errorf("index.html ausente em %s, execute npm run build na raiz do projeto", root.Name())
	}

	// A demonstração é pública e sem sessão. A chave existe só durante o processo.
	cfg := config.Default()
	cfg.App.Env = config.Local
	cfg.App.Key = crypt.GenerateKey(cfg.App.Cipher)
	cfg.App.BasePath = root.Name()

	return laravel.New(laravel.Options{
		Config: cfg,
		Routes: laravel.Routes{
			API: func(route *routing.Router, _ *config.Config) {
				route.Get("/livros/{livro}", showBook)
			},
			Bare: func(route *routing.Router, _ *config.Config) {
				route.Fallback(web.WrapHandler(staticFiles(root)))
			},
		},
	})
}

type book struct {
	ID    int64  `json:"id"`
	Title string `json:"titulo"`
}

func showBook(r *web.Request) *web.Response {
	id, err := r.PathInt("livro")
	if err != nil {
		return web.Fail(err)
	}
	if id != 42 {
		return web.Abort(http.StatusNotFound)
	}
	return web.JSON(book{ID: id, Title: "O jardim das ideias"})
}

func staticFiles(root *os.Root) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		name := strings.TrimPrefix(r.URL.Path, "/")
		if name == "" {
			name = "index.html"
		}
		path, err := filepath.Localize(name)
		if err != nil || strings.Contains("/"+name, "/.") {
			http.NotFound(w, r)
			return
		}
		f, err := root.Open(path)
		if err != nil {
			http.NotFound(w, r)
			return
		}
		defer f.Close()
		info, err := f.Stat()
		if err != nil || !info.Mode().IsRegular() {
			http.NotFound(w, r)
			return
		}

		// Revalida os conteúdos e permite pular para um trecho de áudio via Range.
		w.Header().Set("Cache-Control", "no-cache")
		http.ServeContent(w, r, info.Name(), info.ModTime(), f)
	}
}
