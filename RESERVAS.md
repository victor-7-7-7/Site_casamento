# Presentes e reservas

O site mantém os cartões, filtros, links de lojas e Pix. As reservas reais usam o servidor: a interface só mostra sucesso depois de receber `saved: true` e um identificador da transação. Não há dados pessoais nem reservas em localStorage.

## Situação atual

O catálogo público contém 56 ofertas com fotos em `assets/images/presentes/`. O campo `image` do catálogo aponta para o mesmo arquivo na prévia SQLite e na conectada ao Supabase. A descrição preserva o conteúdo anunciado do kit. O campo `quantity` indica quantas unidades ou kits o casal deseja receber. Enquanto estiver `null`, o cartão mostra a pendência e mantém os links disponíveis. O servidor exige uma quantidade definida para aceitar novas reservas e compras.

## Configurar a lista real

Edite o bloco JSON entre `BEGIN_GIFT_CATALOG` e `END_GIFT_CATALOG` em config.js. Para liberar um presente identificado, preencha `quantity` com a quantidade aprovada pelo casal e sincronize o catálogo local e remoto. A entrada da Shein está inativa e fica fora da configuração pública.

Estrutura de cada item (modelo de formato; não é um presente definitivo):

```json
{
  "id": "identificador-estavel",
  "name": "Nome fornecido pelo casal",
  "description": "Descrição fornecida pelo casal",
  "image": "assets/images/presente.svg",
  "url": "",
  "kind": "traditional",
  "price_cents": null,
  "quantity": 1
}
```

Mantenha o `id` estável. Use preços em centavos e `null` quando o anúncio omitir o valor. O campo `offer` guarda preço anterior, limite superior de uma faixa, desconto, código ou link de cupom e observações de revisão. Os preços correspondem às mensagens exportadas.

Após cadastrar os itens reais, marque `demo` como `false`. Os nomes exibidos, quantidades e estados passam a vir do banco. Editar o arquivo sozinho não altera reservas existentes.

## Uso local

Execute, na pasta do projeto:

```text
python manage.py sync-gifts
python server.py
```

O comando sincroniza os itens informados com o SQLite e preserva os demais itens e reservas. Se a nova quantidade for menor que o total já comprometido, a operação é revertida.

O banco padrão é `.data/rsvps.sqlite3`. `WEDDING_DATABASE` pode definir outro arquivo privado; use a mesma variável no servidor e no comando administrativo. O servidor continua aceitando conexões apenas em `127.0.0.1`.

Para consultar as reservas, execute **somente em um terminal privado**:

```text
python manage.py reservations
python manage.py receive ID_DA_RESERVA
python manage.py cancel ID_DA_RESERVA
python manage.py undo-purchase ID_DA_RESERVA
```

A consulta administrativa contém dados privados. Use `receive` para confirmar uma reserva após o convidado informar a compra. Use `cancel` para liberar uma reserva aberta e `undo-purchase` para cancelar uma compra registrada por engano. A correção mantém o registro no histórico e libera suas unidades. O reenvio da operação anterior continua bloqueado.

## Estados e concorrência

- **Disponível:** ainda há unidades livres, mesmo que parte já esteja reservada ou recebida.
- **Reservado:** todas as unidades estão comprometidas e o recebimento total ainda não foi confirmado.
- **Comprado** indica que a compra foi confirmada para toda a quantidade desejada. O catálogo conserva a chave interna legada `ganhamos`. Para presentes com várias unidades, os cartões também mostram os totais comprados e reservados.

Reservas e recebimentos contam contra a quantidade total; cancelamentos liberam quantidade. Para um item com uma unidade, duas tentativas concorrentes produzem exatamente uma confirmação e um conflito. No SQLite, `BEGIN IMMEDIATE` mantém a verificação e a inserção na mesma transação. No Supabase, uma função SQL bloqueia a linha do presente com `FOR UPDATE` antes de consultar as alocações.

Uma reserva solicita nome completo, telefone, quantidade e consentimento. O telefone é normalizado; não se pede CPF, endereço ou dados bancários. O identificador idempotente é reutilizado em reenvios dos mesmos dados enquanto a janela está aberta. Uma nova tentativa do mesmo nome/telefone para o mesmo item em aberto recebe conflito. A página recarregada consulta novamente o servidor.

## Contratos HTTP

| Operação | Servidor local | Supabase Edge Function |
|---|---|---|
| Catálogo sem dados pessoais | `GET /api/gifts` | `GET /functions/v1/wedding-api/gifts` |
| Reservar | `POST /api/reservations` | `POST /functions/v1/wedding-api/reservations` |
| Confirmar compra externa | `POST /api/purchases` | `POST /functions/v1/wedding-api/purchases` |
| Confirmar presença/ausência | `POST /api/rsvp` | `POST /functions/v1/wedding-api/rsvp` |

A reserva recebe `gift_id`, nome completo, telefone, quantidade, consentimento e um `request_id` UUID. A resposta HTTP 201 traz `saved` e um comprovante privado em `reservation_id`. O convidado deve guardar esse código.

A ação **Já comprei este presente** pede confirmação explícita. Para confirmar uma reserva existente, use o código, os mesmos dados e a quantidade total reservada. Para uma compra direta, deixe o código vazio. A confirmação só aparece depois de `purchased: true`. Abrir os links de loja e cupom apenas navega para fora do site.

## Pix e presentes simbólicos

`pix.key`, `pix.recipient` e `pix.suggestedAmount` estão preparados. `suggestedAmount` está em reais, com `null` enquanto pendente. Os cartões simbólicos existentes usam seu próprio `price`; não preencha a chave até recebê-la do casal. Mantenha `pix.suggestionsAreExamples: true` até confirmar essas sugestões e valores.

O catálogo persistente também aceita itens `symbolic` com quantidades. A reserva representa intenção de presentear; o convidado pode consultar a seção Pix separadamente. Nenhuma ação de copiar chave, abrir janela ou reservar altera o estado para recebido. O site não integra conciliação bancária nem confirma pagamentos automaticamente.

## Uso remoto

Veja [SUPABASE.md](SUPABASE.md). Depois de configurar o projeto correto, `python manage.py export-sql` gera comandos de catálogo para o SQL Editor autenticado. O comando não conecta nem altera nada remotamente. No Supabase, itens removidos do arquivo devem ser desativados no painel (`active=false`); a exportação faz upsert dos itens presentes e preserva os demais. Nunca reduza quantidades editando diretamente a tabela: use `wedding_upsert_gift`.

No SQL Editor privado do Supabase, a função existente `public.wedding_finish_reservation(id, 'received')` confirma uma reserva aberta. Para desfazer a compra e liberar a quantidade, execute `select public.wedding_undo_purchase('UUID_DA_RESERVA'::uuid);` com o ID conferido. Guarde o histórico de operações na tabela privada de reservas. A projeção pública contém apenas os dados do presente e as contagens.
