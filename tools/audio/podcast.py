"""Adaptação do texto de leitura para uma conversa guiada em português."""
from html import unescape
from pathlib import Path
import re

from markdown_it import MarkdownIt

PARSER = MarkdownIt("commonmark").enable("table")
QUESTIONS = {}
for source in sorted(Path(__file__).parent.glob("perguntas*.txt")):
    for line in source.read_text(encoding="utf8").splitlines():
        if not line.strip():
            continue
        slug, text = line.split(" ", 1)
        if slug in QUESTIONS or not text.endswith("?"):
            raise ValueError("Pergunta duplicada ou inválida: " + slug)
        QUESTIONS[slug] = text
TERMS = {'GET /api/livros/42':'uma consulta ao livro quarenta e dois',
         '/api/livros/{livro}':'livros, com o identificador na rota',
         'GET':'guéte', 'POST':'pôust', '404':'quatrocentos e quatro',
         '405':'quatrocentos e cinco', '202':'duzentos e dois', '42':'quarenta e dois',
         ':=':'o sinal de dois pontos seguido de igual', '!=':'diferente de',
         '==':'igual a', '===':'estritamente igual a', '>=':'maior ou igual a',
         '<=':'menor ou igual a', '*':'asterisco', '&':'e comercial',
         '[]':'colchetes', '...':'reticências','<':'menor que','>':'maior que',
         '=':'igual','<−':'seta para a esquerda','<-':'seta para a esquerda',
         '||':'ou','&&':'e', '=>':'seta', '': 'um valor vazio',
         '127.0.0.1':'o endereço local', 'localhost':'o endereço local'}
def inline(value):
    if value in TERMS:
        return TERMS[value]
    s = re.sub(r'(?<=[a-z])(?=[A-Z])',' ',value)
    s = re.sub(r'https?://[^ /]+','o endereço do exemplo',s)
    s = re.sub(r'<([a-zA-Z]\w*)\s*[^>]*>([^<]+)</\1>',r'\1 com o texto \2',s)
    s = re.sub(r'<[/!]?(\w+).*?>',r'elemento \1',s)
    s = re.sub(r'\.(go|js|vue|html|css|env|ts|mod|json|sum)\b',r' ponto \1',s)
    s = re.sub(r'(?<=\w)[/.](?=\w)',' ',s)
    s = re.sub(r'["{}()\[\]_`~|<>/=*#:$\\]',' ',s)
    return ' '.join(s.split()) or 'esse símbolo'

def phrases(text, pause):
    text = unescape(text)
    text = re.sub(r'\[!(?:NOTE|TIP|INFO)\]', 'Vale lembrar.', text)
    text = re.sub(r'\[!\w+\]', 'Atenção.', text)
    text = re.sub(r'https?://[^ ]+','o endereço indicado na aula',text)
    text = re.sub(r'\b[Pp]or exemplo[:,]', 'Por exemplo,',text) if text.startswith('Por exemplo') else text
    text = text.replace(' — ', ', ').replace('…', '.').replace('•', ', ')
    text = re.sub(r"\s+([.,?!])",r"\1",' '.join(text.split()))
    text = re.sub(r'\.{2,}', '.', text)
    text = text.strip(' :,;.\n')
    if not re.search(r'\w',text):
        return
    if text[-1] not in '?!':
        text+='.'
    while len(text)>220:
        cuts=[m.end() for m in re.finditer(r'[.?!](?= )', text[:216])]
        if not cuts or cuts[-1]<58:
            cuts=[m.end() for m in re.finditer(r'[,;:](?= )', text[:215])]
        k=cuts[-1] if cuts and cuts[-1]>45 else text.rfind(' ',0,206)
        if k<1:
            k=208
        yield text[:k], 770 if text[k-1]=='?' else 290 if text[k-1] in '.!' else 105
        text=text[k:].strip()
    if text:
        yield text, max(1000 if text.endswith('?') else 0,pause)

def describe(source,lang):
    """Fale dos resultados ou das operações do exemplo, sem ditar a sintaxe."""
    if not source.strip():
        return
    if lang in ('shell','bash','console','sh','terminal'):
        commands = []
        for line in source.splitlines():
            line=line.strip().removeprefix('$ ')
            if line.startswith(('go ', 'npm ', 'git ', 'node ', './app', 'curl ', 'pnpm ')):
                commands.append(inline(line.split(' #')[0]))
        if commands and len(' '.join(commands)) < 145:
            return ('No terminal, o comando é ' if len(commands)==1 else 'No terminal, siga a sequência. ') + '. Depois, '.join(commands)
    if lang=='json' and '"O jardim das ideias"' in source:
        return 'O exemplo traz só dois campos. O identificador, quarenta e dois, e o título, O jardim das ideias.'
    if lang=='json' and 'Marés' in source:
        return 'O identificador agora vale sete, e o título é Marés.'
    if lang=='go':
        names=re.findall(r'(?m)^func (?:\([^\n)]*\) )?([\w]+)',source)
        if names and names!=['main'] and len(names)<=3:
            return ('A função usada aqui se chama ' if len(names)==1 else 'As funções deste exemplo são ') + ' e '.join(map(inline,names))
        if 'fmt.Print' in source:
            lines=re.findall(r'// (?:Output: |Saída: )?([0-9, .\[\]-]+)$',source,re.M)
            if lines and len(''.join(lines))<55:
                return 'O resultado que aparece no terminal é ' + ', '.join(lines)
    if lang in ('html','vue') and '<h1>' in source:
        header=re.search(r'<h1>([^<{]{2,55})</h1>',source)
        if header:
            return 'Na página do exemplo, o título principal é ' + header[1]
    if lang in ('text','output','') and len(source)<90 and re.fullmatch(r'[\w ,.!?\náéóãíç]+',source):
        return 'O resultado é ' + source.strip()

def script(title, markdown, key, question=None):
    slug=key.split('/')[-1]
    full=slug.startswith("integra-")
    question=question or QUESTIONS.get(slug)
    if full:
        # Separe as falas antes de interpretar Markdown, sem encerrar listas aninhadas.
        markdown = re.sub(r'(?m)^<a (?:name|id)="[^"]+"></a>[ \t]*$', '', markdown)
        notes = re.compile(r"<!--\s*fala:\s*([\s\S]+?)\s*-->")
        speeches = iter(notes.findall(markdown))
        markdown = notes.sub('',markdown)
    if question:
        yield from phrases(question,960)
    else:
        yield from phrases('Hoje, no Caderno. '+title,690)
    row=None
    heading=False
    notice=False
    for t in PARSER.parse(markdown):
        if t.type=='heading_open':
            heading=True
        elif t.type=='heading_close':
            heading=False
        elif t.type=='blockquote_open':
            notice=True
        elif t.type=='blockquote_close':
            notice=False
        elif t.type=='tr_open':
            row=[]
        elif t.type=='tr_close':
            yield from phrases('. '.join(row),370)
            row=None
        elif t.type=='inline':
            text=''.join(inline(p.content) if p.type=='code_inline' else
                         ' ' if p.type in ('softbreak','hardbreak') else
                         p.content if p.type=='text' else '' for p in t.children or [])
            if row is not None:
                row.append(text)
            elif heading:
                if full or text.strip().lower() not in ('introdução','solução','exemplo','exemplos'):
                    yield from phrases(text,670)
            else:
                yield from phrases(text,650 if notice else 430)
        elif t.type in ('code_block','fence'):
            if full:
                speech = next(speeches, None)
                if not speech:
                    raise ValueError("Exemplo sem narração em " + key)
                line=re.sub(r"`([^`]+)`", lambda m:inline(m[1]), speech.strip())
                yield from phrases(line, 680)
                continue
            summary=describe(t.content,t.info.split(' ')[0])
            if summary:
                yield from phrases(summary,570)
        elif t.type=='html_block':
            yield from phrases(re.sub(r'<[^>]+>', ' ', t.content),390)
    if full and next(speeches, None) is not None:
        raise ValueError("Fala extra em " + key)
    if question:
        yield from phrases('Antes de seguir, tenta responder com as suas palavras.',510)
        yield from phrases(question,1150)
