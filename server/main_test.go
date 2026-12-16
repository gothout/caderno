package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func testApp(t *testing.T) http.Handler {
	t.Helper()
	dir := t.TempDir()
	for name, data := range map[string]string{
		"index.html":     "<h1>Caderno</h1>",
		"assets/app.js":  "console.log(42)",
		"audio/aula.mp3": "0123456789",
		".privado":       "oculto",
	} {
		path := filepath.Join(dir, name)
		if err := os.MkdirAll(filepath.Dir(path), 0755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(data), 0644); err != nil {
			t.Fatal(err)
		}
	}
	root, err := os.OpenRoot(dir)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { root.Close() })
	app, err := newApp(root)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { app.Close() })
	return app
}

func TestBook(t *testing.T) {
	app := testApp(t)
	w := httptest.NewRecorder()
	app.ServeHTTP(w, httptest.NewRequest("GET", "/api/livros/42", nil))
	if w.Code != 200 || !strings.HasPrefix(w.Header().Get("Content-Type"), "application/json") {
		t.Fatalf("GET /api/livros/42 retornou %d, %s", w.Code, w.Body.String())
	}
	var data struct {
		ID    int    `json:"id"`
		Title string `json:"titulo"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &data); err != nil || data.ID != 42 || data.Title != "O jardim das ideias" {
		t.Fatalf("resposta inesperada: %s", w.Body.String())
	}

	for _, path := range []string{"/api/livros/7", "/api/livros/abc", "/api/inexistente"} {
		w := httptest.NewRecorder()
		app.ServeHTTP(w, httptest.NewRequest("GET", path, nil))
		if w.Code != 404 || !json.Valid(w.Body.Bytes()) {
			t.Fatalf("GET %s retornou %d, %s", path, w.Code, w.Body.String())
		}
	}
}

func TestStaticFiles(t *testing.T) {
	app := testApp(t)
	for _, tc := range []struct {
		path, body string
		status     int
	}{
		{"/", "<h1>Caderno</h1>", 200},
		{"/assets/app.js", "console.log(42)", 200},
		{"/assets/", "", 404},
		{"/.privado", "", 404},
		{"/ausente.js", "", 404},
	} {
		t.Run(tc.path, func(t *testing.T) {
			w := httptest.NewRecorder()
			app.ServeHTTP(w, httptest.NewRequest("GET", tc.path, nil))
			if w.Code != tc.status || tc.body != "" && w.Body.String() != tc.body {
				t.Fatalf("GET %s retornou %d, %s", tc.path, w.Code, w.Body.String())
			}
		})
	}
}

func TestAudio(t *testing.T) {
	app := testApp(t)
	w := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/audio/aula.mp3", nil)
	req.Header.Set("Range", "bytes=2-5")
	app.ServeHTTP(w, req)
	if w.Code != http.StatusPartialContent || w.Header().Get("Content-Range") != "bytes 2-5/10" || w.Body.String() != "2345" {
		t.Fatalf("trecho incorreto: %d %v %q", w.Code, w.Header(), w.Body.String())
	}
	w = httptest.NewRecorder()
	app.ServeHTTP(w, httptest.NewRequest("HEAD", "/audio/aula.mp3", nil))
	if w.Code != 200 || w.Header().Get("Content-Length") != "10" || w.Body.Len() != 0 {
		t.Fatalf("HEAD incorreto: %d %v %q", w.Code, w.Header(), w.Body.String())
	}
}
