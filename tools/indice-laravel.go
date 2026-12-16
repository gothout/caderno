// Execute em server com go run ../tools/indice-laravel.go > ../content/laravel/simbolos.json.
// Extraia apenas nomes e assinaturas públicas da versão de go.laravel.com em go.mod.
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"go/ast"
	"go/format"
	"go/parser"
	"go/token"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strings"
)

type pkg struct {
	ImportPath, Dir string
	GoFiles         []string
}

func check(err error) {
	if err != nil {
		panic(err)
	}
}
func main() {
	out, err := exec.Command("go", "list", "-json", "go.laravel.com/...").Output()
	check(err)
	dec := json.NewDecoder(bytes.NewReader(out))
	index := map[string][]string{}
	for dec.More() {
		var p pkg
		check(dec.Decode(&p))
		if strings.Contains(p.ImportPath, "/internal/") || strings.HasSuffix(p.ImportPath, "/internal") {
			continue
		}
		fs := token.NewFileSet()
		entries := []string{}
		for _, name := range p.GoFiles {
			file, err := parser.ParseFile(fs, filepath.Join(p.Dir, name), nil, parser.SkipObjectResolution)
			check(err)
			render := func(n any) string {
				var buf bytes.Buffer
				check(format.Node(&buf, fs, n))
				return strings.Join(strings.Fields(buf.String()), " ")
			}
			for _, decl := range file.Decls {
				switch n := decl.(type) {
				case *ast.FuncDecl:
					if !n.Name.IsExported() {
						continue
					}
					if n.Recv != nil {
						recv := strings.TrimPrefix(render(n.Recv.List[0].Type), "*")
						if !ast.IsExported(recv) {
							continue
						}
					}
					n.Body = nil
					entries = append(entries, render(n))
				case *ast.GenDecl:
					for _, spec := range n.Specs {
						switch s := spec.(type) {
						case *ast.TypeSpec:
							if !s.Name.IsExported() {
								continue
							}
							switch t := s.Type.(type) {
							case *ast.StructType:
								entries = append(entries, "type "+s.Name.Name+" struct")
								for _, field := range t.Fields.List {
									for _, f := range field.Names {
										if f.IsExported() {
											entries = append(entries, fmt.Sprintf("%s.%s %s", s.Name.Name, f.Name, render(field.Type)))
										}
									}
								}
							default:
								entries = append(entries, "type "+render(s))
							}
						case *ast.ValueSpec:
							for _, f := range s.Names {
								if f.IsExported() {
									entries = append(entries, n.Tok.String()+" "+f.Name)
								}
							}
						}
					}
				}
			}
		}
		sort.Strings(entries)
		index[p.ImportPath] = entries
	}
	enc := json.NewEncoder(os.Stdout)
	enc.SetIndent("", "  ")
	enc.SetEscapeHTML(false)
	check(enc.Encode(index))
}
