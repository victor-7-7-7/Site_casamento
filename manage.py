"""Administração privada local: execute no computador que guarda o SQLite."""
import argparse
import json
import os
from contextlib import closing
from pathlib import Path
from gifts_backend import initialize, connect, read_catalog, sync_catalog, update_reservation

ROOT = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['sync-gifts', 'reservations', 'receive', 'cancel', 'undo-purchase', 'export-sql'])
    parser.add_argument('reservation_id', nargs='?')
    args = parser.parse_args()
    if args.action == 'export-sql':
        # Para o SQL Editor autenticado. Valores nunca são concatenados sem escape.
        items = read_catalog(ROOT / 'assets/scripts/config.js')
        print('begin;')
        print('set local standard_conforming_strings=on;')
        for item in items:
            value = json.dumps(item, ensure_ascii=False).replace("'", "''")
            print("select public.wedding_upsert_gift('" + value + "'::jsonb);")
        print('commit;')
        return
    database = os.environ.get('WEDDING_DATABASE', str(ROOT / '.data/rsvps.sqlite3'))
    initialize(database)
    if args.action == 'sync-gifts':
        sync_catalog(database, read_catalog(ROOT / 'assets/scripts/config.js'), preserve_others=True)
        print('Catálogo sincronizado. Reservas existentes preservadas.')
    elif args.action == 'reservations':
        with closing(connect(database)) as db:
            rows = db.execute('SELECT id,gift_id,full_name,phone,quantity,state,created_at,updated_at FROM gift_reservations ORDER BY created_at').fetchall()
        print(json.dumps([dict(row) for row in rows], ensure_ascii=False, indent=2))
    else:
        if not args.reservation_id:
            parser.error('Informe o ID da reserva.')
        update_reservation(database, args.reservation_id, 'received' if args.action == 'receive' else 'cancelled', undo_purchase=args.action == 'undo-purchase')
        print('Reserva atualizada. O recebimento só deve ser registrado após conferência efetiva.')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError) as error:
        raise SystemExit(str(error)) from None
