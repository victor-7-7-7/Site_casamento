# Etapa 2 — Preparação da personalização

Data: 26/10/2026.

## Resultado e escopo

O site foi preparado para receber os dados reais dos noivos por `assets/scripts/config.js`, preservando a estrutura e a identidade visual da Etapa 1. Como nomes, datas, textos pessoais e arquivos reais não foram fornecidos, os dados anteriores foram mantidos e os novos campos pessoais ficaram vazios ou identificados entre colchetes.

A mensagem recebida terminava no início das instruções de imagens e vídeos. Foi solicitada a continuação; o trabalho avançou com a organização das mídias e os requisitos já descritos.

Não foram criados painel administrativo, login, banco ou dependências de aplicação. Não houve configuração remota nem publicação.

## Arquivos alterados

| Arquivo | Responsabilidade |
| --- | --- |
| `assets/scripts/config.js` | Configuração organizada, comentada e ampliada; preservação das chaves e valores anteriores. |
| `assets/scripts/app.js` | Vínculos de texto e atributos, conteúdo opcional, programação, mídias configuráveis, mensagens e limite de acompanhantes. |
| `index.html` | Vínculos com a configuração, texto do convite, recepção, chegada, dress code e programação opcionais. |
| `style.css` | Ajustes pontuais para textos configuráveis, mensagem do convite, legenda e programação, mantendo a identidade anterior. |
| `README.md` | Orientações de acesso ao guia, novos campos e validação. |

## Arquivos e pastas adicionados

- `GUIA_PERSONALIZACAO.md`: mapa de campos, instruções de edição, organização das mídias e checklist.
- `RELATORIO_ETAPA_2.md`: este relatório.
- `tests/personalization_harness.js`: cenários de execução do JavaScript com DOM simulado.
- `tests/run_personalization.mjs`: runner opcional com módulos nativos do Node.js, sem instalação de pacotes.
- Pastas com `.gitkeep`: `assets/images/casal/antigas/`, `assets/images/casal/pre-wedding/`, `assets/images/casal/convite/`, `assets/images/local/`, `assets/images/presentes/`, `assets/videos/` e `assets/legendas/`.

## Conteúdo que pode ser personalizado

- Nomes, monograma, data com horário e fuso, frase inicial, versículo, referência e mensagens finais.
- História do casal, fotografias antigas e do pré-wedding, galeria com legendas individuais e vídeo do pedido.
- Origem do vídeo, imagem de capa, caminho das legendas e idioma.
- Local e endereço da cerimônia, chegada dos convidados, acesso e mapa.
- Recepção com nome, endereço, horário, orientações e mapa próprios.
- Programação em lista ordenada conforme a configuração e dress code dos convidados.
- Texto do convite, instruções do envelope e Polaroid própria, reutilizando a foto antiga quando a origem específica estiver vazia.
- Mensagem aos padrinhos, roupas, horário, observações e paleta com nomes e códigos.
- Prazo de confirmação, instruções, rótulos, placeholders e mensagens do formulário.
- Limite de acompanhantes de zero a seis, sem ampliar o contrato já suportado.
- Títulos, menus, botões, avisos e nomes acessíveis no bloco `copy`.
- Presentes e Pix nos campos já existentes.

Nomes, data e local continuam únicos na configuração e são reutilizados no convite e calendário. Campos opcionais vazios não criam programação ou horários fictícios. Os textos são atribuídos como texto simples; tags HTML em mensagens pessoais não são executadas.

O prazo de RSVP continua informativo, sem bloqueio automático. O limite de acompanhantes restringe a interface de forma global; não altera a validação do servidor ou a autorização individual dos convidados.

## Preservação e testes

### Testes Python

Foi executado `python -m unittest discover -s tests -v`. Os seis testes existentes do servidor passaram; o teste opcional de navegador foi ignorado pela configuração padrão.

### Execução do JavaScript

Passaram **374 verificações no ambiente V8 com DOM simulado**, incluindo:

- Todos os vínculos presentes de texto, placeholder, descrição e nome acessível.
- Conteúdos padrão e personalizados, com texto semelhante a HTML tratado literalmente.
- Menu, Escape, galeria, setas, fechamento, retorno de foco e envelope.
- Filtros e estados dos presentes; janela de Pix sem chave e cópia de uma chave somente de teste.
- Blocos opcionais vazios e preenchidos; recepção com mapa próprio; programação com itens válidos.
- Data válida, fuso, contador e conteúdo do arquivo de calendário.
- Polaroid independente, capa, vídeo, legendas e fallback de erro.
- Acompanhantes de zero a seis, limites inválidos, campos dinâmicos e ausência sem acompanhantes.
- Payload, normalização do telefone, mensagens de sucesso, duplicidade, limite de tentativas e erro de rede.
- Contrato de envio remoto com requisições simuladas, sem contato com Supabase.
- Inicialização com a configuração anterior.

O harness não representa um navegador real: não verifica CSS, geometria, validação nativa dos controles, permissões reais de clipboard, acesso de rede, decodificação de vídeo ou leitura por tecnologia assistiva. No executor V8 sem APIs Web, os cenários usam substitutos limitados para URL e UTF-8; o runner Node usa essas APIs nativas quando disponíveis.

### Conferências de preservação

- Os **94 valores anteriores da configuração** foram comparados e preservados; foram adicionadas novas propriedades.
- Todos os IDs anteriores, nomes e atributos de validação dos campos foram mantidos.
- `git diff --check`: sem erros após a revisão final.
- HTML com tags balanceadas, opções nativas sem elementos indevidos e referências de acessibilidade com destino existente.
- Normalização, expressões de validação, payload, endpoints e cabeçalhos de envio comparados com a versão anterior.
- `server.py`, scripts SQL e `tests/test_site.py` permaneceram intactos em relação ao início desta etapa.
- A paleta e os componentes da Etapa 1 foram preservados, com estilos adicionais apenas para os novos conteúdos.

## Pendências

1. Receber os dados reais, fotografias, vídeo e eventual continuação das instruções.
2. Preencher os campos seguindo `GUIA_PERSONALIZACAO.md` e substituir as imagens ilustrativas.
3. Revisar conteúdo longo, cortes de fotografia, programação e blocos opcionais em celular, tablet e computador.
4. Concluir a revisão com navegador real. As restrições e timeouts documentados na Etapa 1 continuam como limite conhecido; os testes de navegador não foram repetidos nesta etapa.
5. Conferir acessibilidade, reprodução real das mídias e interações no ambiente final antes de compartilhar.

Supabase, autenticação, regras de segurança e publicação continuam fora do escopo executado. Os arquivos anteriores de relatório foram preservados.
