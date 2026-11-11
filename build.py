import pathlib
s = pathlib.Path('src')
html = (s/'shell.html').read_text()
core, ui, css = (s/'core.js').read_text(), (s/'ui.js').read_text(), (s/'style.css').read_text()
for name, txt in (('core', core), ('ui', ui)):
    assert '</script' not in txt.lower(), name
html = html.replace('/*STYLE*/', css).replace('/*CORE*/', core).replace('/*UI*/', ui)
pathlib.Path('dist/index.html').write_text(html)
print('dist/index.html', len(html), 'bytes')
