#!/usr/bin/env python3
"""Actual Apache test for JYU encoding migration, including real gzip controls."""
import gzip
import importlib.util
import pathlib
import socket
import subprocess
import tempfile
import time

spec=importlib.util.spec_from_file_location('repair',pathlib.Path(__file__).with_name('JYU_fix_encoding.py'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

def write(p,b):
    p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b)

def run():
    with tempfile.TemporaryDirectory() as d:
        t=pathlib.Path(d);t.chmod(0o755)
        root=t/'www';root.mkdir();root.chmod(0o755)
        www=root/'~zgexy';www.mkdir();www.chmod(0o755)
        for scope,ext in m.SCOPES:
            write(www/scope/'.htaccess',('# legacy\nAddEncoding gzip .'+ext+'\n').encode())
        for lang in m.LANGS:
            for page in ('',)+m.MENU:
                rel=lang+(page+'/' if page else '')+'index.html'
                write(www/rel,('<html><title>'+rel+'</title><body>plain '+rel+'</body></html>').encode())
        for p in ['fi/legacy/index.html','de/legacy/index.html','facilities/legacy/index.html']:
            write(www/p,gzip.compress(b'<html><title>real gzip</title><body>preserve</body></html>'))
        write(www/'data/ame2026.json',b'{"edition":2026}')
        write(www/'data/nubase2026.json',gzip.compress(b'{"edition":2026,"gzip":true}'))
        write(www/'games/legacy1/index.html',gzip.compress(b'<html>legacy1</html>'))
        write(www/'games/legacy2/index.html',gzip.compress(b'<html>legacy2</html>'))
        for p in www.rglob('*'):
            p.chmod(0o755 if p.is_dir() else 0o644)
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
        conf=t/'httpd.conf';conf.write_text(f'''ServerRoot "{t}"
Listen 127.0.0.1:{port}
ServerName localhost
PidFile "{t}/httpd.pid"
ErrorLog "{t}/error.log"
LoadModule mpm_event_module /usr/lib/apache2/modules/mod_mpm_event.so
LoadModule authz_core_module /usr/lib/apache2/modules/mod_authz_core.so
LoadModule mime_module /usr/lib/apache2/modules/mod_mime.so
LoadModule dir_module /usr/lib/apache2/modules/mod_dir.so
TypesConfig /etc/mime.types
User www-data
Group www-data
DocumentRoot "{root}"
<Directory "{root}">
AllowOverride FileInfo
Require all granted
DirectoryIndex index.html
</Directory>
''')
        proc=subprocess.Popen(['apache2','-f',str(conf),'-DFOREGROUND'],stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
        try:
            time.sleep(.5); assert proc.poll() is None,proc.stderr.read().decode()
            m.BASE=f'http://127.0.0.1:{port}/~zgexy/'
            try:m.verify_one(www,'facilities/index.html')
            except ValueError as e: assert 'Invalid gzip' in str(e),e
            else:raise AssertionError('Did not reproduce malformed gzip')
            files={p.relative_to(www).as_posix():p.read_bytes() for p in www.rglob('*') if p.is_file() and p.name!='.htaccess'}
            before={p:p.read_bytes() for p in www.rglob('.htaccess')}
            edits=m.plan(www,True)
            assert len(edits)==6
            assert all(p.read_bytes()==b for p,b in before.items())
            for r in edits: m.atomic(r['path'],r['old'],r['new'],r['mode'])
            assert m.checks(www,list(files))
            assert all((www/p).read_bytes()==b for p,b in files.items())
            assert not m.plan(www,True)
            for r in reversed(edits):m.atomic(r['path'],r['new'],r['old'],r['mode'])
            assert all(p.read_bytes()==b for p,b in before.items())
            try:m.verify_one(www,'facilities/index.html')
            except ValueError:pass
            else:raise AssertionError('Rollback did not restore original configuration')
            print('PASS: real Apache mixed plain/gzip, 72 navigation pages, both URL forms, JSON, data byte preservation, rollback')
        finally:
            proc.terminate();proc.wait(timeout=5)

if __name__=='__main__':run()
