"""Reservas reais em SQLite: concorrência, privacidade e respostas HTTP."""
import concurrent.futures
import http.client
import json
import sqlite3
import threading
import unittest
import uuid
from contextlib import closing
from pathlib import Path
from test_site import TestDirectory
from server import WeddingServer, ROOT
from gifts_backend import sync_catalog, public_catalog, update_reservation, read_catalog, connect


class GiftTests(unittest.TestCase):
    def setUp(self):
        self.temp = TestDirectory()
        self.database = Path(self.temp.name) / 'gifts.sqlite3'
        self.server = WeddingServer(('127.0.0.1', 0), self.database)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.item = dict(id='item-teste', name='Presente de teste', description='Somente teste automatizado',
                         image='assets/images/presente.svg', url='', kind='traditional', quantity=1, price_cents=12500)
        sync_catalog(self.database, [self.item])

    def tearDown(self):
        self.server.shutdown(); self.server.server_close(); self.thread.join()
        self.temp.cleanup()

    def request(self, payload=None, path='/api/reservations', origin=True, method=None):
        client = http.client.HTTPConnection('127.0.0.1', self.server.server_port, timeout=15)
        headers = {'Content-Type': 'application/json'}
        if origin:
            headers['Origin'] = f'http://127.0.0.1:{self.server.server_port}'
        client.request(method or ('POST' if payload is not None else 'GET'), path,
                       json.dumps(payload) if payload is not None else None, headers)
        response = client.getresponse(); result = response.status, json.loads(response.read() or b'{}'); client.close()
        return result

    def payload(self, **changes):
        return {'gift_id': 'item-teste', 'full_name': 'Pessoa Convidada', 'phone': '+5511999999999',
                'quantity': 1, 'request_id': str(uuid.uuid4()), 'consent': True, **changes}

    def test_direct_purchase_races_reservation(self):
        purchase, reservation = self.payload(), self.payload(full_name='Outra Pessoa')
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            sale = pool.submit(self.request, purchase, '/api/purchases')
            hold = pool.submit(self.request, reservation)
            self.assertEqual(sorted([sale.result()[0], hold.result()[0]]), [201, 409])
        self.assertEqual(public_catalog(self.database)['gifts'][0]['remaining'], 0)

    def test_reserved_purchase_retry_and_admin_correction(self):
        receipt = self.request(self.payload())[1]['reservation_id']
        bought = self.payload(reservation_id=receipt)
        self.assertEqual(self.request({**bought, 'full_name':'Outra Pessoa'}, '/api/purchases')[0], 409)
        result = self.request(bought, '/api/purchases')
        self.assertEqual(result, (201, {'saved':True, 'purchased':True, 'reservation_id':receipt}))
        self.assertEqual(self.request(bought, '/api/purchases'), result)
        item = public_catalog(self.database)['gifts'][0]
        self.assertEqual((item['status'], item['purchased'], item['reserved']), ('ganhamos', 1, 0))
        update_reservation(self.database, receipt, 'cancelled', undo_purchase=True)
        self.assertEqual(self.request(bought, '/api/purchases')[0], 409)
        self.assertEqual(public_catalog(self.database)['gifts'][0]['remaining'], 1)

    def test_unknown_quantity_and_direct_purchase(self):
        sync_catalog(self.database, [{**self.item, 'quantity': None}])
        self.assertEqual(self.request(self.payload(), '/api/purchases')[0], 409)
        self.assertEqual(self.request(self.payload())[0], 409)
        sync_catalog(self.database, [self.item])
        payload = self.payload()
        result = self.request(payload, '/api/purchases')
        self.assertTrue(result[1]['purchased'])
        self.assertEqual(result, self.request(payload, '/api/purchases'))
        self.assertEqual(self.request(self.payload(), '/api/purchases')[0], 409)

    def test_simultaneous_single_item(self):
        values = [self.payload(full_name='Primeira Pessoa'), self.payload(full_name='Segunda Pessoa')]
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(self.request, values))
        self.assertEqual(sorted(code for code, _ in results), [201, 409])
        self.assertEqual(self.request(path='/api/gifts')[1]['gifts'][0]['remaining'], 0)
        with closing(connect(self.database)) as db:
            self.assertEqual(db.execute('SELECT count(*) FROM gift_reservations').fetchone()[0], 1)

    def test_simultaneous_quantities(self):
        sync_catalog(self.database, [{**self.item, 'quantity': 3, 'kind': 'symbolic'}])
        values = [self.payload(full_name='Primeira Pessoa', quantity=2), self.payload(full_name='Segunda Pessoa', quantity=2)]
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(self.request, values))
        self.assertEqual(sorted(code for code, _ in results), [201, 409])
        gift = public_catalog(self.database)['gifts'][0]
        self.assertEqual((gift['remaining'], gift['status']), (1, 'disponivel'))
        self.assertEqual(self.request(self.payload(full_name='Terceira Pessoa'))[0], 201)
        self.assertEqual(public_catalog(self.database)['gifts'][0]['status'], 'reservado')

    def test_idempotency_and_duplicate(self):
        payload = self.payload()
        first = self.request(payload)
        self.assertEqual(first[0], 201)
        self.assertEqual(self.request(payload), first)
        self.assertEqual(self.request({**payload, 'request_id': payload['request_id'].upper()}), first)
        self.assertEqual(self.request(self.payload())[0], 409)
        self.assertEqual(self.request({**payload, 'phone': '+5511988888888'})[0], 409)
        self.assertEqual(self.request(path='/api/gifts')[1]['gifts'][0]['status'], 'reservado')

    def test_persist_after_server_restart(self):
        self.assertEqual(self.request(self.payload())[0], 201)
        self.server.shutdown(); self.server.server_close(); self.thread.join()
        self.server = WeddingServer(('127.0.0.1', 0), self.database)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True); self.thread.start()
        self.assertEqual(self.request(path='/api/gifts')[1]['gifts'][0]['remaining'], 0)
        self.assertEqual(self.request(self.payload(full_name='Outra Pessoa'))[0], 409)

    def test_privacy_and_administration(self):
        ident = self.request(self.payload())[1]['reservation_id']
        public = self.request(path='/api/gifts')[1]
        for private in ['full_name', 'phone', 'request_id', 'reservation_id', 'Pessoa Convidada', '+5511999999999']:
            self.assertNotIn(private, json.dumps(public))
        self.assertEqual(self.request(path='/api/reservations')[0], 404)
        self.assertEqual(self.request({}, path='/api/admin')[0], 404)
        self.assertEqual(self.request({}, path='/api/reservations/'+ident)[0], 404)
        self.assertEqual(public['gifts'][0]['status'], 'reservado')  # reserva não é pagamento
        update_reservation(self.database, ident, 'received')
        self.assertEqual(public_catalog(self.database)['gifts'][0]['status'], 'ganhamos')
        with self.assertRaises(ValueError):
            update_reservation(self.database, ident, 'cancelled')

    def test_cancellation_and_sync_preserve_allocations(self):
        initial_payload = self.payload()
        ident = self.request(initial_payload)[1]['reservation_id']
        sync_catalog(self.database, [{**self.item, 'quantity': 2}])
        self.assertEqual(public_catalog(self.database)['gifts'][0]['remaining'], 1)
        self.assertEqual(self.request(self.payload(full_name='Outra Pessoa'))[0], 201)
        with self.assertRaises(ValueError):
            sync_catalog(self.database, [self.item])
        self.assertEqual(public_catalog(self.database)['gifts'][0]['quantity'], 2)
        update_reservation(self.database, ident, 'cancelled')
        self.assertEqual(self.request(initial_payload)[0], 409)
        self.assertEqual(public_catalog(self.database)['gifts'][0]['remaining'], 1)
        sync_catalog(self.database, [])
        self.assertEqual(public_catalog(self.database)['gifts'], [])
        with closing(connect(self.database)) as db:
            self.assertEqual(db.execute('SELECT count(*) FROM gift_reservations').fetchone()[0], 2)

    def test_input_origin_and_limits(self):
        valid = self.payload()
        changes = [{'consent': False}, {'full_name': '<script>'}, {'phone': '123'}, {'quantity': True},
                   {'quantity': 0}, {'quantity': 1001}, {'quantity': 1.5}, {'request_id': 'x'}, {'gift_id': '../x'}]
        for change in changes:
            self.assertEqual(self.request({**valid, **change})[0], 400)
        self.assertEqual(self.request(valid, origin=False)[0], 403)
        self.assertEqual(self.request(valid)[0], 201)
        self.assertEqual(self.request(self.payload())[0], 429)

    def test_demo_never_imported(self):
        config = Path(self.temp.name) / 'config.js'
        config.write_text('/* BEGIN_GIFT_CATALOG */ {"demo":true,"items":[]} /* END_GIFT_CATALOG */',encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'demonstrativo'):
            read_catalog(config)
        config.write_text('/* BEGIN_GIFT_CATALOG */ {"demo":false,"items":[]} /* END_GIFT_CATALOG */',encoding='utf-8')
        self.assertEqual(read_catalog(config), [])


if __name__ == '__main__':
    unittest.main()
