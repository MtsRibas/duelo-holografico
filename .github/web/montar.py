# Monta a versão para navegador (GitHub Pages / itch.io) a partir de files/ (a versão do EXE/APK).
# Uso: python3 .github/web/montar.py SAIDA
import os, re, shutil, sys
src, out = 'files', sys.argv[1]
if os.path.exists(out): shutil.rmtree(out)
shutil.copytree(src, out)
shutil.copytree('web', out, dirs_exist_ok=True)          # páginas extras (privacidade etc.)
p = os.path.join(out, 'index.html'); s = open(p, encoding='utf-8').read()
s = s.replace('<script>window.DH_EXE=true</script>', '')   # sem atualizador: o site já é sempre a última versão
s = s.replace('"/fonts/', '"fonts/')
s = re.sub(r"(['\"])/npm/", r"\1https://cdn.jsdelivr.net/npm/", s)
assert 'DH_EXE=true' not in s and "'/npm/" not in s
open(p, 'w', encoding='utf-8').write(s)
c = os.path.join(out, 'fonts', 'fonts.css'); f = open(c, encoding='utf-8').read()
open(c, 'w', encoding='utf-8').write(f.replace('url(/fonts/', 'url('))
open(os.path.join(out, '.nojekyll'), 'w').close()
print('web montada em', out, sum(len(x[2]) for x in os.walk(out)), 'arquivos')
