"""Preparar arquivos públicos sem publicar e sem incluir dados privados."""
import argparse
import html
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
ASSET_SUFFIXES = {'.js','.css','.svg','.jpg','.jpeg','.png','.webp','.avif','.gif','.ico','.mp4','.webm','.vtt','.woff','.woff2'}


def metadata(source):
    match = re.search(r'/\* BEGIN_SITE_META \*/(.*?)/\* END_SITE_META \*/', source, re.S)
    if not match:
        raise ValueError('Metadados não encontrados em config.js.')
    return json.loads(match[1])


def prepare(output, strict=False):
    output = Path(output).resolve()
    if not output.is_relative_to(ROOT) or output == ROOT or output.parts[len(ROOT.parts)] not in ('dist','.data'):
        raise ValueError('A saída deve ficar dentro de dist/ ou .data/ do projeto.')
    if output.exists():
        raise ValueError('A saída já existe. Escolha uma pasta nova para evitar sobrescrever arquivos.')
    source = (ROOT / 'assets/scripts/config.js').read_text(encoding='utf-8')
    meta = metadata(source)
    url = meta['officialUrl'].strip()
    parsed = urlsplit(url)
    if url and (parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password or parsed.query or parsed.fragment):
        raise ValueError('officialUrl precisa ser a URL HTTPS final, sem credenciais, parâmetros ou fragmentos.')
    # Sem URL definitiva, gera somente pacote de revisão, sem canonical/QR fictício.
    if strict:
        required = re.search(r"supabase:\s*\{\s*url:\s*'([^']*)',\s*publishableKey:\s*'([^']*)'", source)
        catalog = json.loads(re.search(r'/\* BEGIN_GIFT_CATALOG \*/(.*?)/\* END_GIFT_CATALOG \*/', source, re.S)[1])
        if not url or not required or not required[1].startswith('https://') or not required[2].startswith('sb_publishable_'):
            raise ValueError('Produção bloqueada: faltam URL oficial e backend Supabase configurado.')
        if catalog['demo'] or not catalog['items'] or re.search(r":\s*['\"]\[[^'\"\n]{2,}\]['\"]", source) or 'endereço xxxxxxxx' in source:
            raise ValueError('Produção bloqueada: revise catálogo e campos pessoais pendentes em config.js.')
    public_html = (ROOT / 'index.html').read_text(encoding='utf-8')
    escaped_title = html.escape(meta['title'])
    escaped_description = html.escape(meta['description'], quote=True)
    public_html = re.sub(r'<title>.*?</title>', '<title>'+escaped_title+'</title>', public_html, flags=re.S)
    public_html = re.sub(r"(<meta data-content='copy.site.description' name='description' content=')[^']*('>)", lambda m:m[1]+escaped_description+m[2], public_html)
    head = [f'<meta property="og:type" content="website">', f'<meta property="og:locale" content="pt_BR">',
            f'<meta property="og:title" content="{escaped_title}">', f'<meta property="og:description" content="{escaped_description}">',
            '<meta name="twitter:card" content="summary_large_image">', f'<meta name="twitter:title" content="{escaped_title}">',
            f'<meta name="twitter:description" content="{escaped_description}">']
    image = meta.get('shareImage','')
    if image and (not image.startswith('assets/images/') or '..' in Path(image).parts or not (ROOT/image).is_file()):
        raise ValueError('shareImage precisa apontar para uma imagem existente em assets/images/.')
    if url:
        head += [f'<link rel="canonical" href="{html.escape(url,quote=True)}">', f'<meta property="og:url" content="{html.escape(url,quote=True)}">']
        if image:
            absolute_image = url.rstrip('/')+'/'+image
            head += [f'<meta property="og:image" content="{html.escape(absolute_image,quote=True)}">', f'<meta name="twitter:image" content="{html.escape(absolute_image,quote=True)}">']
    if not strict or meta.get('indexable') is not True:
        head.append('<meta name="robots" content="noindex, nofollow">')
    public_html = public_html.replace('</head>', '\n'.join(head)+'\n</head>')
    # Bloqueia chaves de servidor mesmo se alguém as preencher no config por engano.
    for path in (ROOT/'assets/scripts').glob('*.js'):
        text = path.read_text(encoding='utf-8-sig')
        if re.search(r'sb_secret_[A-Za-z0-9_\-]{8,}',text) or '"role":"service_role"' in text:
            raise ValueError('Possível segredo encontrado no frontend. Não publique o pacote.')
        for token in re.findall(r'eyJ[A-Za-z0-9_\-]+\.[A-Za-z0-9_\-]+\.[A-Za-z0-9_\-]+',text):
            import base64
            try:
                claims=json.loads(base64.urlsafe_b64decode(token.split('.')[1]+'==='))
            except (ValueError,UnicodeError):
                continue
            if claims.get('role')=='service_role':
                raise ValueError('Chave service_role no frontend. Não publique o pacote.')
    output.mkdir(parents=True)
    (output/'index.html').write_text(public_html,encoding='utf-8')
    shutil.copyfile(ROOT/'style.css',output/'style.css')
    for path in (ROOT/'assets').rglob('*'):
        if path.is_symlink():
            raise ValueError('Links simbólicos não são permitidos nos arquivos públicos.')
        if not path.is_file() or path.suffix.lower() not in ASSET_SUFFIXES or any(part.startswith('.') for part in path.relative_to(ROOT/'assets').parts):
            continue
        target = output/path.relative_to(ROOT); target.parent.mkdir(parents=True,exist_ok=True); shutil.copyfile(path,target)
    backend = re.search(r"supabase:\s*\{\s*url:\s*'([^']*)'",source)
    origin = urlsplit(backend[1]) if backend and backend[1].startswith('https://') else None
    connect = 'https://'+origin.netloc if origin and origin.netloc else ''
    policy = "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https:; media-src 'self' https:; connect-src 'self' "+connect+"; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'"
    (output/'_headers').write_text('/*\n  Content-Security-Policy: '+policy+'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n',encoding='utf-8')
    (output/'robots.txt').write_text('User-agent: *\n'+('Allow: /\n' if strict and meta.get('indexable') is True else 'Disallow: /\n'),encoding='utf-8')
    return output


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',default='dist/public')
    parser.add_argument('--production',action='store_true',help='Exige URL, backend e personalização concluídos.')
    args=parser.parse_args()
    try:
        print(prepare(ROOT/args.output,args.production))
    except (ValueError,KeyError) as error:
        raise SystemExit(str(error)) from None
