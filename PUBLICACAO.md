# Preparação para publicação

O site continua sem publicação. Não foi criado serviço pago, domínio ou projeto remoto. O pacote atual é de revisão e mantém os dados pendentes visíveis.

## Arquitetura compatível

O HTML/CSS/JavaScript e as mídias podem ser hospedados como arquivos estáticos com HTTPS. As respostas e reservas precisam do Supabase configurado conforme [SUPABASE.md](SUPABASE.md). Uma hospedagem estática não executa `server.py` nem torna o SQLite local acessível pela internet.

O servidor Python serve para uso local. Não expor sua porta como substituto de backend de produção. A versão remota usa a Edge Function para validação, controle de frequência e persistência.

## Gerar os arquivos públicos

```text
python scripts/prepare_public.py --output dist/public
```

O comando só prepara arquivos no disco. A saída deve ser uma pasta nova dentro de `dist/` ou `.data/`; ele não apaga nem sobrescreve uma saída anterior. Para uma segunda revisão, escolha outro nome.

O pacote contém apenas `index.html`, `style.css`, arquivos públicos de `assets/`, `_headers` e `robots.txt`. Ficam de fora bancos, `.data`, `.git`, `.env`, scripts Python, testes, SQL, instruções e relatórios. Arquivos ocultos não são copiados. O preparo verifica também formatos conhecidos de chaves privilegiadas nos scripts públicos. Ainda cabe revisar o conteúdo antes de qualquer publicação.

Foi gerado localmente `dist/revisao-2026-10-28/`. Não foi enviado a nenhum serviço.

## Configuração de produção

Todas as informações editáveis continuam em `assets/scripts/config.js`:

- `site.officialUrl`: URL HTTPS final; atualmente vazia.
- `site.title`, `site.description`, `site.shareImage`: metadados de compartilhamento. A imagem aponta para uma foto real existente.
- `site.indexable`: permanece `false`; os noivos devem decidir se desejam indexação por buscadores.
- `supabase`: URL, chave pública e nome da função, após homologação.
- `giftCatalog`: catálogo real confirmado, com `demo: false`, sincronizado com o banco.
- Dados pessoais do convite, local, RSVP, Pix e orientações: preencher/revisar antes da versão definitiva.

O comando com `--production` exige URL e backend preenchidos, catálogo real e ausência dos placeholders pessoais identificados. O pacote de revisão permanece permitido com os dados atuais; o pacote definitivo é recusado enquanto essas pendências existirem. Esse comando não testa credenciais ou conectividade remota e não substitui a homologação.

Os metadados Open Graph e Twitter são inseridos no HTML gerado para que leitores de compartilhamento não dependam de JavaScript. Sem URL oficial, canonical, og:url e URL absoluta da imagem não são inventados. Com a URL configurada, eles são gerados automaticamente. O favicon SVG existente foi preservado. A revisão gera `noindex, nofollow` e robots.txt restritivo; isso orienta buscadores, mas **não controla acesso às fotos ou ao convite**. Para uma prévia privada remota futura, usar controle de acesso da hospedagem.

## Hospedagem e domínio, após nova solicitação

Escolher um serviço estático com HTTPS e configurar como diretório público somente a saída gerada. Não publicar a raiz do repositório. O arquivo `_headers` usa o formato aceito pelo [Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/headers/); em outro provedor, traduzir essas regras para a configuração equivalente. Não se presume que todo host interpreta esse arquivo.

Os cabeçalhos preparados incluem CSP, bloqueio de frames, nosniff, política de referência e restrição de câmera/microfone/geolocalização. A CSP permite o backend Supabase configurado, as fontes Google e as mídias HTTPS. Conferir a aplicação efetiva dos cabeçalhos no host escolhido e as interações reais do navegador antes de liberar convidados. Esta preparação não criou conta ou escolheu plano.

Após definir domínio, cadastrar DNS conforme o provedor, aguardar o certificado e conferir a URL final com HTTPS. Atualizar `site.officialUrl` e a lista exata `WEDDING_ALLOWED_ORIGINS`; incluir cada variante de domínio necessária ou redirecionar para a canônica. Regenerar o pacote e testar presença, reservas e compartilhamento nessa origem. Não presumir que localhost estará autorizado em produção.

## QR Codes

Somente após definir e testar a URL oficial, montar os destinos:

- URL oficial + `#presentes`.
- URL oficial + `#pix`.
- URL oficial + `#local`.
- URL oficial + `#confirmacao`.

Gerar PNG ou SVG em um gerador local de QR, usando essas URLs exatas. Não inserir nomes ou telefones de convidados nos códigos. Escanear cada arte em dois celulares, conferir HTTPS e seção de destino e testar a impressão no tamanho real. Guardar o arquivo final junto às artes do convite. Não foi gerado QR com URL provisória.

## Pendências para liberação

Ainda são necessários: dados definitivos do local/mapa, tradução do versículo, demais textos e orientações pendentes, catálogo real, chave/recebedor Pix se o recurso for utilizado, Supabase implantado e homologado, URL/domínio escolhidos e revisão visual em celular/tablet/desktop. O vídeo continua com apresentação de espera porque o arquivo não foi fornecido.

A publicação exige uma nova solicitação do usuário.
