# Continuação — site de casamento de Júlia e Victor

Revisão final em 28/10/2026. Foram executadas as partes possíveis das Etapas 2 a 6, sobre o projeto existente. A publicação e a implantação remota não foram realizadas.

## Entregas e situação

| Etapa | Entrega | Situação |
|---|---|---|
| 2 | Endereço temporário, mapa condicionado e dados reais preservados | Personalização provisória concluída |
| 3 | API, SQLite, quantidades, reservas transacionais, formulário e administração privada | Funcional localmente; aguarda catálogo real |
| 4 | SQL/RLS, Edge Function, cliente remoto e configuração documentada | Preparada; sem implantação/homologação remota |
| 5 | Testes de API, persistência, privacidade, JS, estrutura e pacote | Verificações locais aprovadas; navegador bloqueado por timeout |
| 6 | Pacote estático, metadados, headers, orientações de domínio/QR | Revisão local gerada; sem publicação |

## O que foi preservado

Nomes, cerimônia em 11/11/2027 às 17h, fuso de São Paulo, história fornecida e três fotografias reais. O versículo continua sem tradução inventada. Mantidos menu, envelope, galeria, contador, calendário, filtros, Pix, RSVP com acompanhantes/ausência/consentimento e identidade visual. O contrato de campos RSVP é o mesmo; o endpoint remoto passou à Edge Function protegida e seu consumidor foi atualizado.

Os exemplos não se tornaram dados definitivos. A lista de presentes segue com aviso demonstrativo até o casal definir itens e valores. A disponibilidade real só é exibida após consulta ao banco; o recebimento é registrado apenas por ação privada após conferência.

## Arquivos de implementação

- Frontend: `assets/scripts/config.js`, `assets/scripts/app.js`, novo `assets/scripts/gifts.js`, `index.html`, `style.css`.
- Backend local/administração: `server.py`, novos `gifts_backend.py` e `manage.py`.
- Supabase: `supabase/setup.sql`, `supabase/verify.sql`, novos `supabase/reservations.sql`, `supabase/config.toml`, `supabase/functions/wedding-api/index.js` e `.env.example` sem valores.
- Preparo e testes: `.gitignore`, `scripts/prepare_public.py`, `tests/test_site.py`, `tests/test_gifts.py`, `tests/test_public.py`, `tests/personalization_harness.js`, `tests/edge_harness.js`, `tests/run_personalization.mjs`.
- Instruções: README, GUIA_PERSONALIZACAO, RESERVAS, SUPABASE e PUBLICACAO. Relatórios anteriores preservados.

## Validação final

`python -m unittest discover -s tests -v`: 19 testes aprovados, incluindo os seis originais; 1 opcional de navegador ignorado. Testes reais de concorrência e persistência usam bancos temporários separados do banco do casal.

424 verificações JavaScript com DOM simulado e 32 do handler Edge com serviços simulados aprovadas. Fotos verificadas por SHA-256. Arquivos Python compilados sem erro.

Execução separada de navegador: Edge com timeout nas três larguras (320/768/1440); não aprovado. SQL/PostgreSQL e Supabase remoto não foram executados. Não há afirmação de aprovação visual ou de permissões efetivas de um projeto remoto.

O pacote mais recente está em `dist/revisao-2026-10-28/`, sem banco, SQL, testes ou credenciais privadas. Nada foi publicado.

## Relatórios e instruções

- [Etapa 2, complemento](RELATORIO_ETAPA_2_COMPLEMENTO.md).
- [Etapa 3](RELATORIO_ETAPA_3.md) e [uso das reservas](RESERVAS.md).
- [Etapa 4](RELATORIO_ETAPA_4.md) e [implantação Supabase pendente](SUPABASE.md).
- [Etapa 5](RELATORIO_ETAPA_5.md).
- [Etapa 6](RELATORIO_ETAPA_6.md) e [preparo de publicação](PUBLICACAO.md).

## Próximos passos

Definir catálogo real e dados pessoais pendentes, obter projeto/credenciais do Supabase, implantar e homologar banco/função, validar o site em navegador funcional e definir URL/domínio. A publicação exige uma nova solicitação. Não foi solicitado pagamento, criada conta ou executada alteração remota irreversível.
