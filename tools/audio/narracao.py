"""Ajustes fonéticos para o vocabulário de programação em português do Brasil."""

import re

# Termos cuja leitura habitual em português difere da pronúncia do eSpeak.
WORDS = {
    "go": "gôu", "golang": "gôu léng", "goroutine": "gôu rutín",
    "goroutines": "gôu rutíns", "vue": "víu", "javascript": "djava script",
    "typescript": "táipe script", "react": "riáct", "vite": "vít",
    "mysql": "mai SQL", "sqlite": "SQL láite", "node": "nôude",
    "middleware": "midouér", "handler": "réndler", "handlers": "réndlers",
    "frontend": "frónt end", "backend": "béqui end", "github": "guiti rãb",
    "html": "HTML", "css": "CSS", "url": "URL", "api": "API", "http": "HTTP",
    "npm": "NPM", "js": "JS", "json": "JSON", "sql": "SQL", "php": "PHP",
    "post": "pôust", "get": "guét", "put": "pút", "delete": "dilít",
    "body": "bódi", "head": "réd", "title": "táitol", "script": "escrípt",
    "string": "estríng", "int": "ínt", "func": "fânc", "return": "ritârn",
    "true": "trú", "false": "fóls", "print": "print", "println": "print éle ene",
    "fmt": "éfe eme tê", "run": "rãn", "build": "bíld", "key": "qui",
    "middlewares": "midouérs", "frameworks": "frêim uórks", "inertia": "inércia",
    "boolean": "bulian", "strings": "estríngs", "git": "guit",
    "generate": "djénereit", "main": "mêin", "package": "péquidj",
    "import": "impórt", "env": "ê ene vê", "if": "íf", "else": "élse",
    "const": "cónst", "let": "lét", "function": "fânction", "type": "táipe",
    "localhost": "lôucal róst", "utf": "u tê éfe", "h1": "agá um", "h2": "agá dois",
    "h3": "agá três", "h4": "agá quatro", "h5": "agá cinco", "h6": "agá seis",
}
NOTICES = {"NOTE": "Nota", "TIP": "Dica", "WARNING": "Atenção", "CAUTION": "Cuidado",
           "IMPORTANT": "Importante"}


def pronunciation(text):
    text = re.sub(r"\[!(\w+)\]", lambda m: NOTICES.get(m[1], m[1]) + ". ", text)
    text = re.sub(r"\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b",
                  "o identificador do exemplo", text, flags=re.I)
    text = re.sub(r"\b[0-9a-f]{25,}\b", "o hash do exemplo", text, flags=re.I)
    text = re.sub(r"\b[0-9a-z.]+-\d{14}-[a-z0-9]+(?:\+incompatible)?\b",
                  "a versão do exemplo", text, flags=re.I)
    text = re.sub(r"\b[\w.+-]*%[0-9a-fA-F]{2}[^\s]+", "o parâmetro codificado", text)
    text = re.sub(r"(?<=\w)(?=elemento\s)", " ", text)
    text = re.sub(r"(?<=\d)\.(?=\d)", " ponto ", text)
    text = re.sub(r"\w+", lambda m: WORDS.get(m[0].lower(), m[0]), text)
    return " ".join(text.split())
