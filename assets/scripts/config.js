/* PERSONALIZAÇÃO DO SITE
 * Edite apenas este arquivo e adicione as mídias nas pastas indicadas.
 * Campos [ENTRE COLCHETES] aguardam os dados do casal.
 * Mantenha aspas, vírgulas e chaves. Conteúdo público: não inclua segredos.
 * Guia e checklist: GUIA_PERSONALIZACAO.md.
 */
window.WEDDING_CONFIG = {

  // PUBLICAÇÃO — URL oficial vazia até definir o domínio. Sem publicação automática.
  // Metadados no HTML público são gerados por scripts/prepare_public.py.
  site: /* BEGIN_SITE_META */
  {
    "officialUrl": "",
    "title": "Júlia & Victor | Nosso casamento",
    "description": "Vamos celebrar o casamento de Júlia e Victor em 11 de novembro de 2027, às 17h.",
    "shareImage": "assets/images/casal/casal-abracados.jpg",
    "indexable": false
  }
  /* END_SITE_META */,

  // 1. NOIVOS — substitua os campos entre colchetes pelos dados reais.
  bride: 'Júlia',
  groom: 'Victor',
  monogram: 'J & V',

  // Data e hora da cerimônia em ISO 8601 com fuso. Exemplo de FORMATO:
  // 2027-10-16T16:00:00-03:00. Deixe vazio até confirmar a data.
  // A mesma data alimenta o convite, o contador e o calendário; não a duplique.
  dateISO: '2027-11-11T17:00:00-03:00',
  timeZone: 'America/Sao_Paulo',

  // Rótulos de espera usados enquanto dateISO estiver vazio ou inválido.
  dateLabel: '[DATA DO CASAMENTO]',
  timeLabel: '[HORÁRIO DA CERIMÔNIA]',

  // Frase de abertura e versículo com referência.
  // Use \n para criar parágrafos; não insira tags HTML.
  welcome: '[MENSAGEM DE ABERTURA ESCRITA PELO CASAL]',
  verse: '[TEXTO DE 1 CORÍNTIOS 13:4–7 — TRADUÇÃO E REDAÇÃO A CONFIRMAR]',
  verseReference: '1 Coríntios 13:4–7',

  // 2. NOSSA HISTÓRIA — texto fornecido em conteudos/historia-para-validar.txt.
  // Redação preservada; os noivos poderão revisá-la. Use \n\n entre parágrafos.
  story: 'Em uma pequena cidade, onde as estrelas pareciam brilhar mais intensamente, dois corações se encontraram em um café à beira da praça. Victor e Júlia, ambos em busca de algo mais na vida, trocaram olhares tímidos que logo se transformaram em sorrisos. Com o passar dos meses, suas conversas se aprofundaram, revelando sonhos e medos. Juntos, eles descobriram a beleza nas pequenas coisas: as caminhadas sob a luz da lua, os filmes de domingo e os planos de viajar pelo mundo. Cada momento compartilhado se tornou uma página da história que estavam escrevendo juntos, uma narrativa de amor que florescia a cada dia.',

  // 3. FOTOS — troque src por caminhos relativos a partir da raiz do site.
  // Ex.: assets/images/casal/pre-wedding/abertura.jpg.
  // Preencha alt com uma descrição; position ajusta o corte, ex.: center 35%.
  // Marque photosAreIllustrative como false somente após substituir as imagens.
  photosAreIllustrative: true,

  // hero: abertura; story: pré-wedding; old: foto antiga.
  // invitation: Polaroid do convite (src vazio reutiliza old); venue: arte/foto do local.
  // caption é a legenda da fotografia. A legenda de story é opcional.
  // illustrative: false identifica a foto real, mesmo se outras ainda forem exemplos.
  photos: {
    hero: {
      src: 'assets/images/casal/casal-abracados.jpg',
      alt: 'Victor e Júlia sorrindo abraçados diante de uma paisagem ao entardecer',
      position: '52% 20%',
      illustrative: false
    },
    story: {
      src: 'assets/images/casal/casal-beira-mar.jpg',
      alt: 'Victor e Júlia juntos diante do mar',
      caption: 'Diante do mar',
      position: 'center 10%',
      illustrative: false
    },
    old: {
      src: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=600&q=80',
      alt: 'Fotografia ilustrativa — substituir por uma foto antiga',
      caption: 'Foto antiga a adicionar — imagem ilustrativa'
    },
    invitation: {
      src: 'assets/images/casal/pedido-casamento.jpg',
      alt: 'Victor ajoelhado durante o pedido de casamento a Júlia à beira-mar',
      caption: 'O nosso pedido',
      position: 'center top',
      illustrative: false
    },
    venue: {
      src: 'assets/images/local-aquarela.svg',
      alt: 'Ilustração decorativa de jardim e casa em tons de aquarela; substituir pela arte do local do casamento',
      caption: 'Ilustração do local a personalizar'
    }
  },

  // 5. CERIMÔNIA — nome, endereço, mapa HTTPS e orientações de acesso.
  // guestArrival é o horário de chegada dos convidados (texto, ex.: 15h30).
  // Deixe os campos opcionais vazios quando não se aplicarem.
  venue: {
    name: '[NOME DO LOCAL]',
    address: 'endereço xxxxxxxx',
    mapUrl: '',
    notes: '[INFORMAÇÕES SOBRE ACESSO E ESTACIONAMENTO]',
    guestArrival: ''
  },

  // Recepção em outro local: preencha estes campos. Deixe tudo vazio se não
  // quiser um bloco separado. startTime é texto; mapUrl precisa usar HTTPS.
  reception: {
    name: '',
    address: '',
    startTime: '',
    mapUrl: '',
    notes: ''
  },

  // Programação opcional. Mantenha [] até definir os horários reais.
  // Modelo de item: { time: '[HORÁRIO]', title: '[ATIVIDADE]', description: '[DETALHES]' }.
  // A lista aparece na ordem informada, sem inventar horários.
  schedule: [],

  // Orientação de roupa dos convidados. Vazio oculta este bloco.
  guestDressCode: '',

  // 6. CONVITE — texto da carta e instruções do envelope.
  // Nomes, data e local são reutilizados dos campos principais.
  invitation: {
    text: '[TEXTO DO CONVITE ESCRITO PELO CASAL]',
    closedHint: 'Toque no selo para abrir o convite',
    openedHint: 'Esperamos você para celebrar com a gente.'
  },

  // 7. PADRINHOS — mensagem, roupa, chegada, paleta e observações.
  // A paleta abaixo é ilustrativa: cada item tem name e color no formato #RRGGBB.
  party: {
    message: '[MENSAGEM PARA OS PADRINHOS E MADRINHAS]',
    dressCode: '[DRESS CODE DOS PADRINHOS E MADRINHAS]',
    arrival: '[HORÁRIO DE CHEGADA DOS PADRINHOS]',
    palette: [
      {
        color: '#818974',
        name: 'Oliva (sugestão)'
      },
      {
        color: '#b69382',
        name: 'Terracota (sugestão)'
      },
      {
        color: '#c6b8a1',
        name: 'Areia (sugestão)'
      }
    ],
    paletteNote: '[ORIENTAÇÕES SOBRE AS CORES — paleta ilustrativa]',
    notes: '[OBSERVAÇÕES OPCIONAIS PARA OS PADRINHOS]'
  },

  // maxCompanions: inteiro de 0 a 6; 0 oculta a escolha de acompanhantes.
  // Esse limite só restringe a interface e não amplia o limite do servidor.
  // labels, placeholders e messages personalizam a apresentação sem mudar a API.
  // Nos modelos de texto, preserve {index} e {count}.
  rsvp: {
    maxCompanions: 6,
    formIntro: 'Os campos marcados com * são obrigatórios.',
    labels: {
      fullName: 'Nome completo',
      phone: 'Telefone ou WhatsApp',
      phoneHint: 'Inclua o DDD. Para outros países, use + e o código do país.',
      attendance: 'Você estará com a gente?',
      yes: 'Sim, poderei ir',
      no: 'Não poderei ir',
      companionCount: 'Número de acompanhantes',
      onlyMe: 'Somente eu',
      oneCompanion: '1 acompanhante',
      manyCompanions: '{count} acompanhantes',
      companionName: 'Nome completo do acompanhante {index} *',
      companionsHint: 'Considere apenas as pessoas incluídas no seu convite.',
      submit: 'Autorizar e enviar resposta',
      privacy: 'Ao enviar, você autoriza Victor e Júlia a usar seu nome, telefone, resposta e nomes dos acompanhantes para organizar o casamento e entrar em contato sobre o evento. Só a organização tem acesso. Para corrigir seus dados ou retirar a autorização, fale com o casal pelo mesmo canal do convite.'
    },
    placeholders: {
      fullName: 'Como está no seu convite',
      phone: '(00) 00000-0000'
    },
    messages: {
      unavailable: 'A confirmação on-line estará disponível em breve. Aguarde as orientações do casal.',
      localPreview: 'Prévia local: as respostas serão salvas neste computador.',
      invalid: 'Confira o telefone com DDD e informe nome e sobrenome de cada pessoa.',
      sending: 'Enviando com carinho…',
      rateLimit: 'Aguarde um minuto antes de tentar novamente.',
      duplicate: 'Já existe uma resposta para este nome e telefone. Para conferir ou alterar, fale com o casal.',
      successAttending: 'Resposta recebida com carinho! Estamos felizes em celebrar esse dia com você. ♡',
      successDeclining: 'Resposta recebida. Obrigado por nos avisar e por fazer parte da nossa história. ♡',
      networkError: 'Não conseguimos confirmar o recebimento. Verifique sua conexão e tente novamente. Se já recebemos a resposta, o reenvio não criará outra.'
    }
  },

  // CATÁLOGO PERSISTENTE — JSON estrito entre os marcadores, sem comentários internos.
  // demo=false consulta o catálogo do backend; items=[] não importa nem cria presentes.
  // demo=true exibe somente os exemplos locais e não aceita reservas.
  // Ao receber a lista real: demo=false e items com id estável, name, description,
  // image, url HTTPS, kind (traditional/symbolic), price_cents (inteiro ou null),
  // quantity (1 a 1000). Sincronize pelo comando privado descrito em RESERVAS.md.
  giftCatalog: /* BEGIN_GIFT_CATALOG */
  {"demo": false, "items": [
    {"id":"lista-01","name":"Cuba de sobrepor Siena para lavabo","description":"Cuba Pia De Sobrepor Para Banheiro Lavabo Lavatório Armário Gabinete Suspenso Oval Branca De Mármore Sintético 40x23 siena - SOS Acabamentos by Orcia","url":"https://meli.la/2J3XbkS","image":"assets/images/presentes/lista-01.jpg","price_cents":13094,"quantity":1,"offer":{"original_cents":24659,"coupon":"PROMOCONSTRU"}},
    {"id":"lista-02","name":"Kit colcha cobre-leito Ponto Cruz, 3 peças","description":"Kit Colcha Cobre Leito 3 Peças 300 Fios Ponto Cruz Macio e Elegante","url":"https://s.shopee.com.br/1qd7LhO57z","image":"assets/images/presentes/lista-02.jpg","price_cents":11490,"quantity":1,"offer":{"original_cents":24019,"coupon_url":"https://s.shopee.com.br/2gCELEKlsI","coupon":"R$ 10 OFF"}},
    {"id":"lista-03","name":"Kit de acessórios de lavabo com ducha higiênica","description":"Kit Banheiro Lavabo Kit Acessórios Banheiro Ducha Higiênica Acabamento Registro Chuveiro Base Deca","url":"https://s.shopee.com.br/7puKXEDHl5","image":"assets/images/presentes/lista-03.jpg","price_cents":12990,"quantity":1,"offer":{"original_cents":18905,"coupon_url":"https://s.shopee.com.br/BUtP8c4cm","coupon":"R$ 10 OFF"}},
    {"id":"lista-04","name":"Cafeteira Electrolux ECM30, 1,5 L, 127 V","description":"Cafeteira Elétrica Electrolux inox filtro permanente removivel capacidade 1,5L 38 xicaras função timer painel digital desligamento automatico ECM30 127v, cor aço escovado","url":"https://amzn.promos.link/sQv1E6","image":"assets/images/presentes/lista-04.jpg","price_cents":24900,"quantity":1,"offer":{"original_cents":36990}},
    {"id":"lista-05","name":"Jogo de panelas Bianco cappuccino, 10 peças","description":"Jogo De Panelas Antiaderente 10 Peças Teflon bianco Cor Cappuccino","url":"https://meli.la/1Q7S1Xe","image":"assets/images/presentes/lista-05.webp","price_cents":15817,"quantity":1,"offer":{"original_cents":25677,"coupon":"CASAMELI"}},
    {"id":"lista-06","name":"Jogo de 6 xícaras com pires Ryo Maresia, 75 ml","description":"Jogo De 6 Xícaras Pequenas 75ml Com Pires Ryo Maresia Off White","url":"https://meli.la/1q4jT9Y","image":"assets/images/presentes/lista-06.webp","price_cents":13192,"quantity":1,"offer":{"original_cents":19400,"coupon":"CASAMELI"}},
    {"id":"lista-07","name":"Faqueiro Tramontina Búzios, 24 peças","description":"Jogo Talheres Faqueiro Búzios Aço Inox 24 Peças Tramontina","url":"https://meli.la/2hx8eCh","image":"assets/images/presentes/lista-07.webp","price_cents":5014,"quantity":1,"offer":{"original_cents":9497,"coupon":"CASAMELI"}},
    {"id":"lista-08","name":"Kit de 20 potes herméticos de acrílico","description":"Kit 20 Potes Porta Mantimento Herméticos 2,3litros 1,1litro 500ml Acrílico Empilhável Transparência Cristal Livre de BPA.","url":"https://meli.la/1RqdSUX","image":"assets/images/presentes/lista-08.webp","price_cents":13391,"quantity":1,"offer":{"original_cents":23913,"coupon":"CASAMELI"}},
    {"id":"lista-09","name":"Kit de 6 potes de vidro com tampa de bambu, 200 ml","description":"Kit 6 Potes De Vidro Herméticos Com Tampa De Bambu De 200ml Para Mantimentos Alimentos Grãos Café Massas Cereais Cozinha Com Vedação Hermética Vidro Borossilicato Livre Bpa Transparente","url":"https://meli.la/2a2kdBt","image":"assets/images/presentes/lista-09.webp","price_cents":3681,"quantity":1,"offer":{"original_cents":6932,"coupon":"SEMPREPROMO"}},
    {"id":"lista-10","name":"Kit de 10 marmitas de vidro, 640 ml","description":"Kit 10 Pote Vidro Hermético Marmita 640ml Micro-ondas Freezer Forno Organização Geladeira","url":"https://meli.la/2CCnPeF","image":"assets/images/presentes/lista-10.webp","price_cents":8399,"quantity":1,"offer":{"original_cents":14787,"coupon":"CASAMELI","note":"Possível alternativa à oferta 12."}},
    {"id":"lista-11","name":"Travessa refratária Oxford Tango Maresia, 2 L","description":"Travessa Refratária Tango 2l Oxford Maresia Média Off White","url":"https://meli.la/2hGUsAy","image":"assets/images/presentes/lista-11.webp","price_cents":7600,"quantity":1,"offer":{"original_cents":10674,"coupon":"CASAMELI"}},
    {"id":"lista-12","name":"Kit de 10 marmitas de vidro Aristus, 640 ml","description":"Kit 10 Potes Vidro Hermético Aristus 640ml Marmita Anti Vazamento Forno Micro-ondas Freezer Tampa 4 Travas - Branco","url":"https://meli.la/2v3CfZc","image":"assets/images/presentes/lista-12.webp","price_cents":7701,"quantity":1,"offer":{"original_cents":18875,"coupon":"CASAMELI","note":"Possível alternativa à oferta 10."}},
    {"id":"lista-13","name":"Aparelho de jantar Oxford Ryo Volcano, 20 peças","description":"Aparelho de jantar 20 peças volcano ryo Oxford porcelana","url":"https://meli.la/2JU2oAA","image":"assets/images/presentes/lista-13.webp","price_cents":24362,"quantity":1,"offer":{"original_cents":51614,"coupon":"CASAMELI"}},
    {"id":"lista-14","name":"Caneca natalina de cerâmica com Papai Noel e boneco de neve","description":"Caneca de Cerâmica Natalina com Alça, Estampa Papai Noel e Boneco de Neve Decoração Natal.","url":"https://s.shopee.com.br/2Vt0Fi1CqZ","image":"assets/images/presentes/lista-14.jpg","price_cents":3390,"quantity":1,"offer":{"original_cents":4581,"note":"Canecas semelhantes nas ofertas 52 e 53."}},
    {"id":"lista-15","name":"Mesa de centro Paris Demoglass","description":"Mesa de Centro Sala Grande Orgânica Pés Palito Mesinha Retro Paris Preta e Wood - Demoglass","url":"https://s.shopee.com.br/906TG1JDsb","image":"assets/images/presentes/lista-15.jpg","price_cents":9790,"quantity":1,"offer":{"original_cents":14612}},
    {"id":"lista-16","name":"Abajur de mesa marrom e branco","description":"Abajur Luminária De Mesa Cabeceira Quarto Sala Escritório Marrom Branco 127/220v","url":"https://meli.la/25wqgfV","image":"assets/images/presentes/lista-16.webp","price_cents":2092,"quantity":1,"offer":{"original_cents":5435,"coupon":"MEUVALE"}},
    {"id":"lista-17","name":"Varal de chão dobrável FST101, 3 andares","description":"Varal Dobrável De Chão 3 Andares De Roupas Grande Com Rodinha Aba Lateral Retrátil Para Cabide FST101","url":"https://magalu.promos.link/xNo5xO","image":"assets/images/presentes/lista-17.webp","price_cents":6291,"quantity":1,"offer":{"original_cents":12990}},
    {"id":"lista-18","name":"Kit de peseira premium, 4 peças","description":"KIT PESEIRA PREMIUM – 4 PEÇAS","url":"https://s.shopee.com.br/20wimjjtBB","image":"assets/images/presentes/lista-18.jpg","price_cents":9631,"quantity":1,"offer":{}},
    {"id":"lista-19","name":"Espelho orgânico retangular, 53 × 110 cm","description":"Espelho Orgânico Retangular 53x110cm Grande Moderno Decorativo Para Parede Sala Quarto Banheiro","url":"https://s.shopee.com.br/4LKdX46pEo","image":"assets/images/presentes/lista-19.jpg","price_cents":17000,"quantity":1,"offer":{"original_cents":20988}},
    {"id":"lista-20","name":"Cuba gourmet de inox com acessórios","description":"Cuba Gourmet Cozinha Pia Aço Inoxidável 60x42cm e 50x40cm com Acessórios","url":"https://s.shopee.com.br/5q9RJSEfUn","image":"assets/images/presentes/lista-20.jpg","price_cents":14689,"quantity":1,"offer":{"original_cents":31253,"note":"Confirmar tamanho e preço da variante."}},
    {"id":"lista-21","name":"Conjunto de 3 tigelas de inox","description":"Conjunto 3 Tigelas Inox Premium Bowls Aço Inoxidável","url":"https://amzlink.me/yghzm4e","image":"assets/images/presentes/lista-21.jpg","price_cents":5500,"quantity":1,"offer":{}},
    {"id":"lista-22","name":"Kit de 3 escorredores e 3 peneiras de inox","description":"Kit 6 peças Escorredor De Arroz + Escorredor De Macarrão + Escorredor telado + 3 Peneiras Inox","url":"https://s.shopee.com.br/70LOgAjpoR","image":"assets/images/presentes/lista-22.jpg","price_cents":5990,"quantity":1,"offer":{"original_cents":14610}},
    {"id":"lista-23","name":"Jogo de tapetes e passadeira Linea, 3 peças","description":"Kit Tapetes Passadeira 3 Peças Linea Luxo Tear Para Cozinha","url":"https://meli.la/1LQAAX6","image":"assets/images/presentes/lista-23.webp","price_cents":11650,"quantity":1,"offer":{"original_cents":28553,"coupon":"MELISUPERCLUB"}},
    {"id":"lista-24","name":"Mesa de madeira Ester Cimol, 210 cm","description":"Mesa de Madeira Ester 210 Cm Cinamomo - Cimol.","url":"https://s.shopee.com.br/LoUea70jx","image":"assets/images/presentes/lista-24.jpg","price_cents":73772,"quantity":1,"offer":{"original_cents":89851,"coupon_url":"https://s.shopee.com.br/4fxToXqNQd","coupon":"R$ 35 OFF em lojas oficiais"}},
    {"id":"lista-25","name":"Trio de vasos de cerâmica Duna","description":"Kit Trio de Vasos Duna Premium Cerâmica Alta Qualidade Luxo Decoração Casa Sala Mesa","url":"https://s.shopee.com.br/1BNbav4YYQ","image":"assets/images/presentes/lista-25.jpg","price_cents":10976,"quantity":1,"offer":{"original_cents":11200}},
    {"id":"lista-26","name":"Faqueiro Belifou dourado, 24 peças","description":"Belifou Kit 24 Jogo De Talheres Aço Inoxidável Prata Louça Dourada","url":"https://s.shopee.com.br/6fiY7DxeMD","image":"assets/images/presentes/lista-26.jpg","price_cents":4449,"quantity":1,"offer":{"original_cents":8724,"note":"Preferência por dourado. Possível duplicidade com a oferta 51."}},
    {"id":"lista-27","name":"Jogo de 6 copos de vidro canelado, 450 ml","description":"Jogo 6 Copos de Vidro Canelado 450ml Elegante Resistente para Água Suco e Drinks","url":"https://s.shopee.com.br/5VWaijkAyy","image":"assets/images/presentes/lista-27.jpg","price_cents":3495,"quantity":1,"offer":{"original_cents":7436}},
    {"id":"lista-28","name":"Pote de vidro natalino com tampa, 300 ml","description":"Potes de Vidro Natalinos 300mL - Porta Mini Biscoitos Porta Doces Bomboniere Decoração de Natal com Tampa Decorada","url":"https://s.shopee.com.br/8pn2bsrC4Y","image":"assets/images/presentes/lista-28.jpg","price_cents":3490,"quantity":1,"offer":{"original_cents":4106}},
    {"id":"lista-29","name":"Trio de formas com fundo removível","description":"Kit 3 Formas com Fundo Removível Antiaderente com Fundo Removível para torta Bolo","url":"https://s.shopee.com.br/gRKr7mZqF","image":"assets/images/presentes/lista-29.jpg","price_cents":3989,"quantity":1,"offer":{"original_cents":6539}},
    {"id":"lista-30","name":"Galheteiro de vidro com dosador, 500 ml","description":"Galheteiros de Vidro 500ml | Bico Dosador Cortiça | Vinagre | Azeite | Óleo","url":"https://s.shopee.com.br/7fb5BFa6vW","image":"assets/images/presentes/lista-30.jpg","price_cents":1989,"quantity":1,"offer":{"original_cents":3371}},
    {"id":"lista-31","name":"Jogo Atlântica, 2 toalhas de banho e 2 de rosto","description":"Jogo/Kit 2 Toalhas de Banho + 2 Toalhas de Rosto Fio Penteado Grossa 100% Algodão 520g/m² Atlântica","url":"https://s.shopee.com.br/7KyEjmu59J","image":"assets/images/presentes/lista-31.webp","price_cents":16790,"quantity":1,"offer":{"original_cents":25060,"note":"Cor escolhida: verde-orvalho."}},
    {"id":"lista-32","name":"Petisqueira Oxford Domus Brisa com 3 bowls e bandeja","description":"Jogo de Petisqueira 3 Bowls com Bandeja em Cerâmica Retangular Para Servir Domus Brisa Oxford","url":"https://s.shopee.com.br/50aJwpg4Af","image":"assets/images/presentes/lista-32.jpg","price_cents":7995,"quantity":1,"offer":{"original_cents":15990}},
    {"id":"lista-33","name":"Cesto de banheiro em algodão trançado","description":"Cesto Organizador De Banheiro Algodão Trançado Alça De Couro Multiuso Porta Papel Toalha","url":"https://s.shopee.com.br/4fxTWNeVX6","image":"assets/images/presentes/lista-33.jpg","price_cents":3580,"quantity":1,"offer":{"original_cents":4972}},
    {"id":"lista-34","name":"Kit de dispensers herméticos com dosador","description":"Dispenser Pote Hermético Multiuso Acrílico Kit Porta Mantimento Cozinha Tampa Dosador Lavanderia Sabão Líquidos Premium","url":"https://s.shopee.com.br/8AXLfEneYX","image":"assets/images/presentes/lista-34.jpg","price_cents":2990,"quantity":1,"offer":{"original_cents":4902,"note":"O anúncio menciona 4 unidades em forma de pergunta. Confirmar composição."}},
    {"id":"lista-35","name":"Kit de 5 utensílios de cozinha de inox","description":"KIT 5 Peças Inox Cozinha | Amassador Batata e Alho, Descascador, Espremedor Limão e Ralador 4 Faces.","url":"https://s.shopee.com.br/gRKj5lUga","image":"assets/images/presentes/lista-35.jpg","price_cents":4790,"quantity":1,"offer":{"original_cents":9979}},
    {"id":"lista-36","name":"Cooktop Itatiaia Essencial, 5 bocas","description":"Cooktop Itatiaia Essencial 5 Bocas Preto – Bivolt 127V/220V com Acendimento Automático","url":"https://s.shopee.com.br/qkkkVFsIb","image":"assets/images/presentes/lista-36.jpg","price_cents":37516,"quantity":1,"offer":{"original_cents":48254,"coupon_url":"https://s.shopee.com.br/5AtjuSzNUG","coupon":"R$ 35 OFF"}},
    {"id":"lista-37","name":"Prateleira de parede para canecas em MDF","description":"PRATELEIRA DE CANECAS ORGANICA MDF 15MM ORGANIZADOR DE COZINHA PAREDE","url":"https://s.shopee.com.br/80DvHJx49a","image":"assets/images/presentes/lista-37.jpg","price_cents":15400,"quantity":1,"offer":{"original_cents":24839}},
    {"id":"lista-38","name":"Kit de 3 colheres de pau","description":"Kit 03 Unidades Colher De Pau45cm, 40cm, 36cm. Culinária. Madeira (cor Natural)","url":"https://meli.la/1UtuugD","image":"assets/images/presentes/lista-38.webp","price_cents":2699,"quantity":1,"offer":{"original_cents":3599,"coupon":"MEUACHADO"}},
    {"id":"lista-39","name":"Manta de microfibra Habitat","description":"Manta De Microfibra Queen Casal Toque Extra Macio Antialérgico Quentinho Flanel Habitat","url":"https://br.shp.ee/iqNXaNxc","image":"assets/images/presentes/lista-39.jpg","price_cents":3989,"quantity":1,"offer":{"discount":"58%","note":"Preferência por vinho, queen."}},
    {"id":"lista-40","name":"Chaleira elétrica de inox, 1,8 L, 110 V","description":"Chaleira Elétrica Jarra 1.8L Café Chá Inox 110v Preto Matte","url":"https://s.shopee.com.br/9zyyidCYsI","image":"assets/images/presentes/lista-40.jpg","price_cents":5518,"quantity":1,"offer":{"original_cents":7074}},
    {"id":"lista-41","name":"Smart TV Philco Roku, 43 polegadas","description":"Smart TV 43\" Philco Roku TV HDR10 Dolby Áudio","url":"https://a.co/d/0brQQVSR","image":"assets/images/presentes/lista-41.jpg","price_cents":null,"quantity":1,"offer":{}},
    {"id":"lista-42","name":"Caminho de mesa Oxford Farm House com babado","description":"Trilho com Babado Caminho Passadeira Centro de Mesa Oxford Xadrez Farm House Mesa Posta.","url":"https://s.shopee.com.br/1149l54S9E","image":"assets/images/presentes/lista-42.jpg","price_cents":2990,"quantity":1,"offer":{"note":"Preferência por xadrez bege."}},
    {"id":"lista-43","name":"Kit de 3 cestos de bambu com forro","description":"Kit 3 Cestos Organizadores de Bambu Retangulares com Forro Lavável Multiuso Organizar Casa Banheiro Cozinha Guarda-Roupa Lavanderia Armazenamento de Objetos - Nany Pink.","url":"https://meli.la/2C23DTp","image":"assets/images/presentes/lista-43.webp","price_cents":4125,"quantity":1,"offer":{"original_cents":7783}},
    {"id":"lista-44","name":"Mop giratório de inox com balde de 9 L e refil","description":"Mop Giratório Inox 9L com Balde Centrífuga + Refil Extra em Microfibra para Limpeza Prática e Rápida","url":"https://br.shp.ee/WW2HB3aA","image":"assets/images/presentes/lista-44.jpg","price_cents":6599,"quantity":1,"offer":{}},
    {"id":"lista-45","name":"Rack Holanda, 180 cm, para TV de até 70 polegadas","description":"Rack Para Tv De Até 70 Polegadas, Holanda, 180cm","url":"https://meli.la/25uEipP","image":"assets/images/presentes/lista-45.webp","price_cents":47000,"quantity":1,"offer":{"original_cents":71500,"coupon":"R$ 60 OFF no anúncio, com Pix"}},
    {"id":"lista-46","name":"Bandeja redonda de bambu com pés, 30 cm","description":"Bandeja Redonda Organizadora De Bambu 30cm Com Pés Multiuso","url":"https://br.shp.ee/5Pr8ZhRA","image":"assets/images/presentes/lista-46.jpg","price_cents":4990,"quantity":1,"offer":{"discount":"45%"}},
    {"id":"lista-47","name":"Tigela de cerâmica artesanal Banana Split","description":"Tigela Banana Split fruta Bowl cerâmica artesanal","url":"https://br.shp.ee/5uTGH4kM","image":"assets/images/presentes/lista-47.jpg","price_cents":2939,"quantity":1,"offer":{"discount":"50%"}},
    {"id":"lista-48","name":"Descanso oval de cerâmica branca, segunda linha","description":"Descanso Oval Branco estilo LeCruset 2ª Linha Pequenos Defeitos de Fabricação em Cerâmica","url":"https://br.shp.ee/wXWcafnj","image":"assets/images/presentes/lista-48.jpg","price_cents":2990,"quantity":1,"offer":{}},
    {"id":"lista-49","name":"Kit de 5 bowls de cerâmica de frutas tropicais","description":"Kit 5 bowls frutas tropicais em cerâmica","url":"https://br.shp.ee/GdxpRopg","image":"assets/images/presentes/lista-49.jpg","price_cents":19637,"quantity":1,"offer":{"discount":"6%"}},
    {"id":"lista-50","name":"Utensílios de silicone para cozinha","description":"Utensílios de Cozinha de Silicone Colher Escumadeira Concha Espátula Pegador de Massa BPA Free","url":"https://br.shp.ee/GmcEKFTW","image":"assets/images/presentes/lista-50.jpg","price_cents":3790,"quantity":1,"offer":{"max_cents":5999,"discount":"35%"}},
    {"id":"lista-51","name":"Faqueiro Belifou dourado de inox, 24 peças","description":"Belifou Kit 24 Jogo De Talheres Inoxidável Suprimentos Cozinha Talheres Dourados Talheres","url":"https://br.shp.ee/7Jutx9Sa","image":"assets/images/presentes/lista-51.jpg","price_cents":4582,"quantity":1,"offer":{"discount":"61%","note":"Possível duplicidade com a oferta 26."}},
    {"id":"lista-52","name":"Caneca de cerâmica em formato de árvore de Natal","description":"Caneca de cerâmica em forma de árvore de natal tridimensional em relevo arco vermelho xícara de café alto valor presente","url":"https://br.shp.ee/cEyTHfTm","image":"assets/images/presentes/lista-52.jpg","price_cents":8938,"quantity":1,"offer":{"note":"Canecas semelhantes nas ofertas 14 e 53."}},
    {"id":"lista-53","name":"Caneca natalina de cerâmica em relevo","description":"Novo santa tridimensional em relevo caneca santa boneco de neve pinguim urso cerâmica copo de água presente do feriado20","url":"https://br.shp.ee/Px5AoNKD","image":"assets/images/presentes/lista-53.jpg","price_cents":8718,"quantity":1,"offer":{"discount":"45%","note":"Canecas semelhantes nas ofertas 14 e 52."}},
    {"id":"lista-54","name":"Açucareiro Hauskraft Bahamas com colher, 250 ml","description":"Açucareiro Cerâmica Com Colher Tampa Bahamas 250ml Hauskraft","url":"https://br.shp.ee/moKxqn4c","image":"assets/images/presentes/lista-54.webp","price_cents":7099,"quantity":1,"offer":{}},
    {"id":"lista-55","name":"Queijeira artesanal de cerâmica","description":"Queijeira Cerâmica Artesanal (Várias Cores) Premium/Cozinha/Decoração/Louça/Café/Casa/Luxo/Queijo","url":"https://br.shp.ee/48sEmf6K","image":"assets/images/presentes/lista-55.jpg","price_cents":14680,"quantity":1,"offer":{"discount":"4%"}},
    {"id":"lista-56","name":"Poltrona Amalfi em bouclé marsala","description":"Poltrona Decorativa Amalfi Boucle Marsala Organica Sala de Estar Recepção Quarto Closet Living Luxo","url":"https://s.shopee.com.br/907avx7o27","image":"assets/images/presentes/lista-56.jpg","price_cents":99000,"quantity":1,"offer":{"original_cents":120732,"note":"Desejo futuro do casal."}}
  ]}
  /* END_GIFT_CATALOG */,

  // 9. PRESENTES — os itens e valores abaixo continuam sendo exemplos.
  // status: disponivel, reservado ou ganhamos; atualização manual.
  // Links de lojas: HTTPS. Imagens podem ficar em assets/images/presentes/.
  gifts: [
    {
      name: 'Café da manhã a dois',
      description: 'Um jogo de xícaras para começar os dias juntos.',
      price: 180,
      status: 'disponivel',
      url: '',
      image: 'assets/images/presente.svg'
    },
    {
      name: 'Mesa cheia de histórias',
      description: 'Louças para os encontros no nosso novo lar.',
      price: 350,
      status: 'disponivel',
      url: '',
      image: 'assets/images/presente.svg'
    },
    {
      name: 'Receitas de uma nova vida',
      description: 'Utensílios para nossas aventuras na cozinha.',
      price: 250,
      status: 'reservado',
      url: '',
      image: 'assets/images/presente.svg'
    },
    {
      name: 'Um brinde ao nosso amor',
      description: 'Taças para celebrar cada pequena conquista.',
      price: 160,
      status: 'ganhamos',
      url: '',
      image: 'assets/images/presente.svg'
    }
  ],

  // Chave e recebedor reais somente quando fornecidos pelo casal.
  // A chave é pública; vazio desativa a cópia. Não coloque senhas aqui.
  pix: {
    key: '',
    recipient: '[NOME DO RECEBEDOR]',
    suggestedAmount: null, // Em reais; null até definir um valor real.
    suggestionsAreExamples: true
  },

  // Backend remoto existente: os três endpoints usam esta Edge Function.
  // Somente URL e chave publishable públicas; nunca service_role, secret ou senha.
  supabase: {
    url: 'https://ouyifoampyhizdwtthci.supabase.co',
    publishableKey: 'sb_publishable_Ma_2zpssfbiJu0LNtIa1_Q_bmjaRaGt',
    functionName: 'wedding-api'
  },

  // 10. TEXTOS DA INTERFACE — títulos, menus, botões e avisos editáveis.
  // title e emphasis preservam a tipografia da Etapa 1. Use texto simples.
  // Nos modelos, preserve {name}, {caption}, {index} ou {count} conforme o campo.
  copy: {
    reservations: {
      demo: 'Demonstração: presentes, valores e estados ilustrativos. A lista real será divulgada pelo casal.',
      loading: 'Consultando a lista de presentes…',
      error: 'Não foi possível consultar a disponibilidade. Tente atualizar a lista.',
      empty: 'A lista de presentes será disponibilizada em breve.',
      refresh: 'Atualizar lista',
      reserve: 'Reservar presente',
      title: 'Reservar com carinho',
      instructions: 'Informe seus dados para que o casal possa identificar a reserva. Reservar não confirma pagamento ou entrega.',
      name: 'Nome completo *',
      phone: 'Telefone com DDD *',
      quantity: 'Quantidade *',
      consent: 'Autorizo o casal a usar meus dados para organizar a reserva ou a confirmação de compra.',
      submit: 'Confirmar reserva',
      sending: 'Confirmando com o servidor…',
      success: 'Reserva confirmada! Depois de comprar na loja, volte para registrar a compra.',
      invalid: 'Confira nome e sobrenome, telefone com DDD, quantidade e consentimento.',
      conflict: 'A disponibilidade mudou ou já existe uma reserva sua para este item. Atualize a lista; para alterações, fale com o casal.',
      rateLimit: 'Muitas tentativas. Aguarde um minuto antes de tentar novamente.',
      networkError: 'Não foi possível confirmar o recebimento. Tente novamente com os mesmos dados; o envio será identificado para evitar duplicação.',
      availability: '{count} unidade(s) disponível(is)',
      symbolic: 'Presente simbólico',
      traditional: 'Para o nosso lar',
      noPrice: 'Valor a combinar',
      close: 'Fechar reserva'
    },
    site: {
      titleSuffix: 'Nosso casamento',
      description: 'Nosso casamento: história, convite, presentes, confirmação de presença e informações para celebrar conosco.',
      skip: 'Pular para o conteúdo',
      footer: 'Feito de amor, para celebrar com você.',
      backToTop: 'Voltar ao início ↑'
    },
    nav: {
      home: 'Início',
      story: 'Nossa história',
      invitation: 'Convite',
      gifts: 'Presentes',
      rsvp: 'Confirme sua presença',
      location: 'Local',
      party: 'Padrinhos'
    },
    hero: {
      eyebrow: 'UM NOVO CAPÍTULO. UMA VIDA INTEIRA.',
      cta: 'Vamos celebrar juntos',
      scroll: 'NOSSO PARA SEMPRE COMEÇA AQUI',
      illustrative: 'Fotografia ilustrativa'
    },
    countdown: {
      days: 'dias',
      hours: 'horas',
      minutes: 'minutos',
      seconds: 'segundos',
      calendar: 'Salvar a data no calendário ↓',
      title: 'Contando os dias para o ',
      emphasis: 'sim.'
    },
    story: {
      eyebrow: '01 / NOSSA HISTÓRIA',
      vertical: 'DO PRIMEIRO ENCONTRO AO PARA SEMPRE',
      title: 'O amor mora\nnos ',
      emphasis: 'detalhes.'
    },
    invitation: {
      eyebrow: '02 / O CONVITE',
      intro: 'Uma carta, um carinho e um convite para celebrar.',
      cardEyebrow: 'COM AMOR, CONVIDAMOS VOCÊ',
      map: 'Ver localização ↗',
      title: 'Tem um lugar reservado\npara você na nossa ',
      emphasis: 'história.'
    },
    gifts: {
      eyebrow: '03 / LISTA DE PRESENTES',
      all: 'Todos',
      available: 'Disponíveis',
      reserved: 'Reservados',
      received: 'Comprados',
      empty: 'Nenhum presente nesta categoria por enquanto.',
      states: {
        disponivel: 'Disponível',
        reservado: 'Reservado com carinho',
        ganhamos: 'Comprado'
      },
      view: 'Ver presente ↗',
      viewLabel: 'Ver {name} na loja (abre em nova aba)',
      thanks: 'Obrigado pelo carinho ♡',
      alreadyReserved: 'Já está reservado',
      noLink: 'Link em breve',
      title: 'Carinho que vira ',
      emphasis: 'lar.'
    },
    rsvp: {
      eyebrow: '04 / CONFIRME SUA PRESENÇA',
      title: 'A festa só fica\ncompleta com ',
      emphasis: 'você.'
    },
    location: {
      eyebrow: '05 / NOSSO PONTO DE ENCONTRO',
      when: 'QUANDO',
      where: 'ONDE',
      map: 'Como chegar',
      noMap: 'Localização em breve',
      arrival: 'CHEGADA DOS CONVIDADOS',
      reception: 'RECEPÇÃO',
      ceremonyTime: 'Cerimônia às {time}',
      calendarSummary: 'Casamento de {names}',
      receptionMap: 'Como chegar à recepção ↗',
      schedule: 'Programação do nosso dia',
      guestDressCode: 'O que vestir',
      title: 'O cenário do\nnosso ',
      emphasis: 'sim.'
    },
    party: {
      eyebrow: '06 / PADRINHOS & MADRINHAS',
      dress: 'O que vestir',
      palette: 'Nossa paleta',
      arrival: 'Um pouquinho antes',
      title: 'Ao nosso lado.\nNo nosso ',
      emphasis: 'coração.'
    },
    accessibility: {
      menu: 'Menu principal',
      openMenu: 'Abrir menu',
      closeMenu: 'Fechar menu',
      backToTop: 'Voltar ao início',
      countdown: 'Tempo até o casamento',
      openEnvelope: 'Abrir o convite',
      openedEnvelope: 'Convite aberto',
      giftFilters: 'Filtrar presentes',
      photoFallback: 'Espaço reservado para uma fotografia do casal',
      photoMissing: 'Foto do casal a adicionar'
    }
  }
};
