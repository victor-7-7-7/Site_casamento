"""Validação do pacote público, arquivos privados e preservação das mídias reais."""
import hashlib
import importlib.util
import json
import re
import unittest
from pathlib import Path
from test_site import TestDirectory
from server import ROOT
from gifts_backend import read_catalog

spec = importlib.util.spec_from_file_location('prepare_public',ROOT/'scripts/prepare_public.py')
public = importlib.util.module_from_spec(spec); spec.loader.exec_module(public)


class PublicTests(unittest.TestCase):
    def test_allowlist_and_sharing_metadata(self):
        with TestDirectory() as temp:
            folder=public.prepare(Path(temp)/'public')
            paths={path.relative_to(folder).as_posix() for path in folder.rglob('*') if path.is_file()}
            for gift in read_catalog(ROOT/'assets/scripts/config.js'):
                self.assertIn(gift['image'], paths)
            self.assertTrue({'index.html','style.css','assets/scripts/config.js','assets/scripts/api.js','assets/scripts/app.js','assets/scripts/gifts.js','_headers','robots.txt'}.issubset(paths))
            self.assertFalse(any(path.startswith(('.data/','tests/','supabase/','conteudos/')) or path.endswith(('.sqlite3','.py','.md','.env')) for path in paths))
            html=(folder/'index.html').read_text(encoding='utf-8')
            self.assertIn('Júlia &amp; Victor',html)
            self.assertIn('property="og:title"',html)
            self.assertIn('noindex, nofollow',html)
            self.assertNotIn('rel="canonical"',html)  # URL oficial não foi fornecida.
            self.assertNotIn('property="og:url"',html)
            self.assertIn("script-src 'self'",(folder/'_headers').read_text(encoding='utf-8'))
            self.assertIn('Disallow: /',(folder/'robots.txt').read_text(encoding='utf-8'))
            with self.assertRaises(ValueError): public.prepare(folder)

    def test_no_external_output_or_production_with_pending_data(self):
        with self.assertRaises(ValueError): public.prepare(ROOT/'public-outside-allowlist')
        with TestDirectory() as temp:
            folder=Path(temp)/'public'
            with self.assertRaisesRegex(ValueError,'Produção bloqueada'):
                public.prepare(folder,strict=True)
            self.assertFalse(folder.exists())

    def test_real_photos_preserved(self):
        hashes={'casal-abracados.jpg':'fa6cf5544d1da8a3147d032f72a6e6d677b055b0091475c5a925013687902621',
                'pedido-casamento.jpg':'3f242857432d92b9b892420ca15385d0998aeee5380e22912b8ab0ba8010010e',
                'casal-beira-mar.jpg':'e6be73e201023f093cf8333f1bfb569e24c28fba7af1e12b32354402f8525c78'}
        for name,digest in hashes.items():
            with self.subTest(name=name):
                self.assertEqual(hashlib.sha256((ROOT/'assets/images/casal'/name).read_bytes()).hexdigest(),digest)

    def test_ids_labels_and_config_blocks(self):
        html=(ROOT/'index.html').read_text(encoding='utf-8'); source=(ROOT/'assets/scripts/config.js').read_text(encoding='utf-8')
        ids=re.findall(r"\bid=['\"]([^'\"]+)",html)
        self.assertEqual(len(ids),len(set(ids)))
        for target in re.findall(r"\bfor=['\"]([^'\"]+)",html): self.assertIn(target,ids)
        for targets in re.findall(r"\baria-(?:labelledby|describedby|controls)=['\"]([^'\"]+)",html):
            for target in targets.split(): self.assertIn(target,ids)
        self.assertEqual(public.metadata(source)['officialUrl'],'')
        self.assertIn("address: 'endereço xxxxxxxx'",source)
        catalog=json.loads(re.search(r'/\* BEGIN_GIFT_CATALOG \*/(.*?)/\* END_GIFT_CATALOG \*/',source,re.S)[1])
        self.assertFalse(catalog['demo'])
        self.assertEqual({item['id'] for item in catalog['items']}, {f'lista-{n:02}' for n in range(1, 57)})
        self.assertEqual(len({item['url'] for item in catalog['items']}), 56)
        for item in catalog['items']:
            self.assertRegex(item['image'], rf"^assets/images/presentes/{item['id']}\.(jpg|webp)$")
            self.assertTrue((ROOT/item['image']).is_file())
        self.assertEqual(sum('coupon_url' in item['offer'] for item in catalog['items']), 4)
        self.assertIsNone(catalog['items'][40]['price_cents'])

    def test_remote_sql_is_private_and_client_uses_edge(self):
        sql=(ROOT/'supabase/reservations.sql').read_text(encoding='utf-8-sig').lower()
        for table in ['wedding_gifts','wedding_gift_reservations','wedding_rate_limits']:
            self.assertIn('alter table public.'+table+' enable row level security',sql)
        self.assertIn('security invoker',sql); self.assertNotIn('security definer',sql)
        self.assertIn('for update',sql); self.assertIn('from public,anon,authenticated',sql)
        scripts = ROOT/'assets/scripts'
        self.assertIn('/functions/v1/', (scripts/'api.js').read_text(encoding='utf-8'))
        for name in ('api.js', 'app.js', 'gifts.js'):
            self.assertNotIn('/rest/v1/wedding_rsvps', (scripts/name).read_text(encoding='utf-8'))


if __name__=='__main__': unittest.main()
