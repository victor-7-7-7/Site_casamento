"""Presentes persistentes. Nenhum dado pessoal é retornado pelo catálogo público."""
import json
import re
import sqlite3
import uuid
from contextlib import closing
from pathlib import Path


class GiftError(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message
        super().__init__(message)


def connect(database):
    db = sqlite3.connect(database, timeout=10)
    db.row_factory = sqlite3.Row
    db.execute('PRAGMA foreign_keys=ON')
    return db


GIFT_SCHEMA = """CREATE TABLE IF NOT EXISTS wedding_gifts (
          id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
          image TEXT NOT NULL, url TEXT NOT NULL DEFAULT '', kind TEXT NOT NULL CHECK(kind IN ('traditional','symbolic')),
          price_cents INTEGER CHECK(price_cents IS NULL OR price_cents >= 0),
          quantity INTEGER CHECK(quantity BETWEEN 1 AND 1000), active INTEGER NOT NULL DEFAULT 1,
          offer TEXT NOT NULL DEFAULT '{}',
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);"""


def initialize(database):
    Path(database).parent.mkdir(parents=True, exist_ok=True)
    with closing(connect(database)) as db, db:
        # SQLite exige recriar somente a estrutura de presentes para aceitar quantidade nula.
        # O bloqueio, a cópia e a verificação de FKs pertencem à mesma transação.
        db.execute('PRAGMA foreign_keys=OFF')
        db.execute('BEGIN IMMEDIATE')
        info = db.execute('PRAGMA table_info(wedding_gifts)').fetchall()
        if any(col['name'] == 'quantity' and col['notnull'] for col in info):
            db.execute(GIFT_SCHEMA.replace('wedding_gifts', 'wedding_gifts_upgrade', 1))
            columns = 'id,name,description,image,url,kind,price_cents,quantity,active,created_at,updated_at'
            db.execute(f'INSERT INTO wedding_gifts_upgrade({columns}) SELECT {columns} FROM wedding_gifts')
            db.execute('DROP TABLE wedding_gifts')
            db.execute('ALTER TABLE wedding_gifts_upgrade RENAME TO wedding_gifts')
            if db.execute('PRAGMA foreign_key_check').fetchone():
                raise ValueError('Referência inválida durante a atualização do catálogo.')
        else:
            db.execute(GIFT_SCHEMA)
        previous = db.execute('PRAGMA table_info(gift_reservations)').fetchall()
        if previous and not any(col['name'] == 'purchase_request_id' for col in previous):
            db.execute('ALTER TABLE gift_reservations ADD COLUMN purchase_request_id TEXT')
        db.commit()
        db.execute('PRAGMA foreign_keys=ON')
        db.executescript('''
        CREATE TABLE IF NOT EXISTS gift_reservations (
          id TEXT PRIMARY KEY, request_id TEXT NOT NULL UNIQUE, purchase_request_id TEXT,
          gift_id TEXT NOT NULL REFERENCES wedding_gifts(id), full_name TEXT NOT NULL,
          normalized_name TEXT NOT NULL, phone TEXT NOT NULL,
          quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000),
          state TEXT NOT NULL DEFAULT 'reserved' CHECK(state IN ('reserved','received','cancelled')),
          consent INTEGER NOT NULL CHECK(consent=1),
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
        CREATE UNIQUE INDEX IF NOT EXISTS gift_one_active_reservation
          ON gift_reservations(gift_id, phone, normalized_name) WHERE state != 'cancelled';
        CREATE UNIQUE INDEX IF NOT EXISTS gift_purchase_operation ON gift_reservations(purchase_request_id);
        CREATE INDEX IF NOT EXISTS gift_capacity ON gift_reservations(gift_id, state);
        ''')


def read_catalog(config_path):
    text = Path(config_path).read_text(encoding='utf-8')
    match = re.search(r'/\* BEGIN_GIFT_CATALOG \*/(.*?)/\* END_GIFT_CATALOG \*/', text, re.S)
    if not match:
        raise ValueError('Bloco JSON do catálogo não encontrado em config.js.')
    catalog = json.loads(match[1])
    if catalog.get('demo') is not False:
        raise ValueError('Catálogo demonstrativo: configure os itens reais e demo: false antes de sincronizar.')
    return catalog['items']


def sync_catalog(database, items, *, preserve_others=False):
    if not isinstance(items, list) or len(items) > 200:
        raise ValueError('Use uma lista de até 200 presentes.')
    cleaned, ids = [], set()
    for item in items:
        if not isinstance(item, dict):
            raise ValueError('Presente inválido.')
        ident = item.get('id', '')
        if not isinstance(ident, str) or not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,63}', ident) or ident in ids:
            raise ValueError('IDs únicos: letras minúsculas, números e hífens, até 64 caracteres.')
        ids.add(ident)
        name, description = item.get('name'), item.get('description', '')
        image, url = item.get('image', 'assets/images/presente.svg'), item.get('url', '')
        kind, price, quantity = item.get('kind', 'traditional'), item.get('price_cents'), item.get('quantity')
        if not isinstance(name, str) or not 2 <= len(name.strip()) <= 120 or not isinstance(description, str) or len(description) > 1000:
            raise ValueError('Confira nome e descrição do presente.')
        if not isinstance(image, str) or len(image) > 2048 or not image.startswith(('assets/', 'https://')):
            raise ValueError('A imagem precisa ser local em assets/ ou HTTPS.')
        if not isinstance(url, str) or len(url) > 2048 or (url and not url.startswith('https://')):
            raise ValueError('O link da loja precisa usar HTTPS.')
        if kind not in ('traditional', 'symbolic') or (quantity is not None and (type(quantity) is not int or not 1 <= quantity <= 1000)):
            raise ValueError('Confira o tipo e a quantidade (1 a 1000).')
        if price is not None and (type(price) is not int or not 0 <= price <= 100000000):
            raise ValueError('Valor em centavos inteiros ou null.')
        cleaned.append((ident, name.strip(), description, image, url, kind, price, json.dumps(item.get("offer", {}), ensure_ascii=False), quantity))
    with closing(connect(database)) as db, db:
        db.execute('BEGIN IMMEDIATE')
        for row in cleaned:
            allocated = db.execute("SELECT coalesce(sum(quantity),0) FROM gift_reservations WHERE gift_id=? AND state!='cancelled'", (row[0],)).fetchone()[0]
            if (row[-1] or 0) < allocated:
                raise ValueError('A quantidade não pode ser menor que as reservas ativas/recebidas.')
        if not preserve_others:
            db.execute('UPDATE wedding_gifts SET active=0, updated_at=CURRENT_TIMESTAMP')
        db.executemany('''INSERT INTO wedding_gifts(id,name,description,image,url,kind,price_cents,offer,quantity)
            VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,
            description=excluded.description,image=excluded.image,url=excluded.url,kind=excluded.kind,
            price_cents=excluded.price_cents,offer=excluded.offer,quantity=excluded.quantity,active=1,updated_at=CURRENT_TIMESTAMP''', cleaned)


def public_catalog(database):
    with closing(connect(database)) as db:
        rows = db.execute('''SELECT g.id,g.name,g.description,g.image,g.url,g.kind,g.price_cents,g.quantity,g.offer,
            coalesce(sum(CASE WHEN r.state!='cancelled' THEN r.quantity ELSE 0 END),0) AS allocated,
            coalesce(sum(CASE WHEN r.state='received' THEN r.quantity ELSE 0 END),0) AS received
            FROM wedding_gifts g LEFT JOIN gift_reservations r ON r.gift_id=g.id
            WHERE g.active=1 GROUP BY g.id ORDER BY g.created_at,g.id''').fetchall()
    result = []
    for row in rows:
        item = dict(row)
        allocated = item.pop('allocated')
        remaining = max(0, (item['quantity'] or 0) - allocated)
        item['offer'] = json.loads(item['offer'])
        received = item.pop('received')
        item.update(remaining=remaining, purchased=received, reserved=allocated-received,
                    status='disponivel' if item['quantity'] is None else 'ganhamos' if received >= item['quantity'] else 'disponivel' if remaining else 'reservado')
        result.append(item)
    return {'gifts': result}


def validate_reservation(data):
    if not isinstance(data, dict) or data.get('consent') is not True or data.get('website'):
        raise GiftError(400, 'Confira os campos e autorize o uso dos dados.')
    name = data.get('full_name')
    if not isinstance(name, str):
        raise GiftError(400, 'Informe nome e sobrenome.')
    name = ' '.join(name.split())
    if not 5 <= len(name) <= 120 or len(name.split()) < 2 or not all(c.isalpha() or c in " '-’." for c in name):
        raise GiftError(400, 'Informe nome e sobrenome.')
    phone, gift_id, quantity = data.get('phone'), data.get('gift_id'), data.get('quantity')
    if not isinstance(phone, str) or not re.fullmatch(r'\+[1-9][0-9]{9,14}', phone):
        raise GiftError(400, 'Informe um telefone válido com DDD.')
    if not isinstance(gift_id, str) or not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,63}', gift_id):
        raise GiftError(400, 'Presente inválido.')
    if type(quantity) is not int or not 1 <= quantity <= 1000:
        raise GiftError(400, 'Quantidade inválida.')
    request_id = data.get('request_id')
    try:
        if not isinstance(request_id, str) or str(uuid.UUID(request_id)) != request_id.lower():
            raise ValueError()
    except ValueError:
        raise GiftError(400, 'Identificador de envio inválido.') from None
    return name, phone, gift_id, quantity, request_id.lower()


def reserve(database, data, *, purchase=False):
    name, phone, gift_id, quantity, request_id = validate_reservation(data)
    try:
        with closing(connect(database)) as db, db:
            db.execute('BEGIN IMMEDIATE')  # Verificação e inserção no mesmo bloqueio transacional.
            receipt = data.get('reservation_id') if purchase else None
            if receipt is not None:
                try:
                    receipt = str(uuid.UUID(receipt))
                except (ValueError, TypeError, AttributeError):
                    raise GiftError(400, 'Confira o código da reserva.') from None
                row = db.execute('SELECT * FROM gift_reservations WHERE id=?', (receipt,)).fetchone()
                if not row or (row['gift_id'], row['phone'], row['normalized_name'], row['quantity']) != (gift_id, phone, name.lower(), quantity):
                    raise GiftError(409, 'Não foi possível confirmar essa reserva.')
                return confirm_purchase(db, row, request_id)
            previous = db.execute('SELECT * FROM gift_reservations WHERE request_id=?', (request_id,)).fetchone()
            if previous:
                if previous['state'] == 'cancelled':
                    raise GiftError(409, 'Esta reserva foi cancelada. Fale com o casal para conferir.')
                if (previous['gift_id'], previous['phone'], previous['normalized_name'], previous['quantity']) != (gift_id, phone, name.lower(), quantity):
                    raise GiftError(409, 'Envio já utilizado. Reabra a janela de reserva.')
                if purchase:
                    if previous['purchase_request_id'] != request_id:
                        raise GiftError(409, 'Use o código da sua reserva.')
                    return confirm_purchase(db, previous, request_id)
                return {'saved': True, 'reservation_id': previous['id']}
            gift = db.execute('SELECT quantity,offer FROM wedding_gifts WHERE id=? AND active=1', (gift_id,)).fetchone()
            if not gift:
                raise GiftError(404, 'Presente indisponível.')
            if db.execute("SELECT 1 FROM gift_reservations WHERE gift_id=? AND phone=? AND normalized_name=? AND state!='cancelled'", (gift_id, phone, name.lower())).fetchone():
                raise GiftError(409, 'Já existe uma reserva sua para este presente. Fale com o casal para alterar.')
            allocated = db.execute("SELECT coalesce(sum(quantity),0) FROM gift_reservations WHERE gift_id=? AND state!='cancelled'", (gift_id,)).fetchone()[0]
            if gift['quantity'] is None or json.loads(gift['offer']).get('unidentified') or quantity > gift['quantity'] - allocated:
                raise GiftError(409, 'A disponibilidade mudou. Atualize a lista e escolha outro presente.')
            ident = str(uuid.uuid4())
            db.execute('''INSERT INTO gift_reservations(id,request_id,gift_id,full_name,normalized_name,phone,quantity,consent)
                VALUES(?,?,?,?,?,?,?,1)''', (ident, request_id, gift_id, name, name.lower(), phone, quantity))
            if purchase:
                row = db.execute('SELECT * FROM gift_reservations WHERE id=?', (ident,)).fetchone()
                return confirm_purchase(db, row, request_id)
            return {'saved': True, 'reservation_id': ident}
    except sqlite3.IntegrityError:
        raise GiftError(409, 'Esta reserva já foi registrada.') from None


def confirm_purchase(db, row, operation):
    if row['state'] == 'reserved':
        db.execute("UPDATE gift_reservations SET state='received',purchase_request_id=?,updated_at=CURRENT_TIMESTAMP WHERE id=?", (operation, row['id']))
    elif row['state'] != 'received' or row['purchase_request_id'] != operation:
        raise GiftError(409, 'Confirmação indisponível.')
    return {'saved': True, 'purchased': True, 'reservation_id': row['id']}


def update_reservation(database, ident, state, *, undo_purchase=False):
    if state not in ('received', 'cancelled'):
        raise ValueError('Estado administrativo inválido.')
    with closing(connect(database)) as db, db:
        db.execute('BEGIN IMMEDIATE')
        expected = 'received' if undo_purchase else 'reserved'
        result = db.execute("UPDATE gift_reservations SET state=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND state=?", (state, ident, expected))
        if result.rowcount != 1:
            raise ValueError('Reserva não encontrada ou já finalizada. Nenhuma alteração realizada.')
