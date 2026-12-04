// Conteúdo extraído do site atual (remopolimeros.com.br): linhas de produto. Grades e textos conferidos com o site oficial em 27/11/2026.
// Cada grade: [nome, descrição curta, arquivo da ficha técnica em assets/fichas/]. O ABS RM 121 V0 ficou de fora a pedido do marketing da Remo.
// "props" alimenta os filtros do guia de seleção.
window.REMO_MATERIALS = [
  {
    id: "abs", name: "ABS", full: "Acrilonitrila Butadieno Estireno",
    desc: "Plástico de engenharia versátil, conhecido pela resistência ao impacto e resistência térmica. Fácil processabilidade, fabricado em várias cores, com aditivação para intempéries, anti-chama, reforço com fibra de vidro e outros.",
    apps: ["Interior/exterior de automóveis", "Compartimento de geladeira", "Fotocopiadora", "Aspirador de pó"],
    traits: ["Durabilidade", "Excelente processabilidade", "Cores diversas", "Excelente resistência ao impacto", "Boa resistência à temperatura"],
    segments: ["automotivo", "linha-branca", "eletro"],
    props: ["impacto", "chama", "uv", "temperatura"],
    grades: [
      ["ABS RM 100", "Alto impacto. Capacetes, tubos e acessórios diversos.", "ABS-RM-100.pdf"],
      ["ABS RM 121", "Bom equilíbrio de propriedades mecânicas, impacto excelente. Elétricos e eletrônicos, diversos.", "ABS-RM-121.pdf"],
      ["ABS RM 312", "Propósitos gerais, retardante de chama. Atende à Diretiva RoHS. Elétricos e eletrônicos, diversos.", "ABS-RM-312.pdf"],
      ["ABS RM 324 HF", "Alto fluxo, retardante de chama. Atende à Diretiva RoHS. Elétricos e eletrônicos, diversos.", "ABS-RM-324-HF.pdf"],
      ["ABS RM 380", "Alto fluxo. Elétricos e eletrônicos, brinquedos e diversos.", "ABS-RM-380.pdf"],
      ["ABS RM 404", "Alta temperatura. Peças internas e externas automotivas, elétricos e eletrônicos.", "ABS-RM-404.pdf"],
      ["ABS RM 749 LG", "Baixo brilho, alta temperatura. Interior de automóveis (porta-luvas, portas laterais).", "ABS-RM-749-LG.pdf"],
      ["ABS RM 221", "Alto impacto, baixo brilho. Chapas para diversas aplicações, automotivo.", "ABS-RM-221.pdf"],
      ["ABS RM 324", "Propósitos gerais, retardante de chama. Atende à Diretiva RoHS. Elétricos e eletrônicos, diversos.", "ABS-RM-324.pdf"],
      ["ABS RM 350UV", "Alto fluxo, alto brilho, aditivado para resistência a intempéries. Elétricos e eletrônicos (monitores).", "ABS-RM-350UV.pdf"],
      ["ABS RM 401", "Alta temperatura. Peças internas e externas automotivas, elétricos e eletrônicos.", "ABS-RM-401.pdf"],
      ["ABS RM 558AI", "Propósitos gerais, transparente. Elétricos e eletrônicos, visores, copiadoras.", "ABS-RM-558AI.pdf"],
      ["ABS RM 800", "Extrusão e injeção, alto impacto. Chapas e perfis; peças que exigem alta resistência à fadiga.", "ABS-RM-800.pdf"]
    ]
  },
  {
    id: "abs-pc", name: "ABS-PC", full: "Composto de ABS e Policarbonato",
    desc: "Plástico de engenharia que combina alto impacto, alta rigidez e excelente resistência à temperatura. Fabricado em diversos teores de PC e ABS, com resistência a intempéries, anti-chama, reforçado e outros.",
    apps: ["Interior e exterior de automóveis", "Eletroeletrônicos", "Celulares"],
    traits: ["Excelente propriedade mecânica", "Excelente propriedade térmica", "Cores diversas", "Excelente resistência ao impacto", "Boa resistência à temperatura"],
    segments: ["automotivo", "eletro"],
    props: ["impacto", "chama", "temperatura"],
    grades: [
      ["ABS-PC RM 500 MP", "Composto de PC e ABS para injeção e cromação. Peças internas e externas de automóveis.", "ABS-PC-RM-500-MP.pdf"],
      ["ABS-PC RM5001 FR", "Composto de PC e ABS para injeção, retardante de chama, livre de halogênio. Elétricos e eletrônicos, peças técnicas.", "ABS-PC-RM5001-FR-1.pdf"],
      ["ABS-PC RM5007FM V0", "Composto de PC e ABS para injeção, retardante de chama, livre de halogênio. Elétricos e eletrônicos, peças técnicas.", "ABS-PC-RM5007FM-V0-1.pdf"],
      ["ABS-PC RMT50", "Composto de ABS e PC para injeção. Peças internas e externas de automóveis, elétricos e eletrônicos.", "ABS-PC-RMT50.pdf"],
      ["ABS-PC RMT70", "Composto de ABS e PC para injeção. Peças internas e externas de automóveis, elétricos e eletrônicos.", "ABS-PC-RMT70.pdf"],
      ["ABS-PC RM 5007A", "Composto de PC e ABS para injeção. Peças internas e externas de automóveis.", "ABS-PC-RM-5007A.pdf"],
      ["ABS-PC RM 5007 HT", "Composto de PC e ABS para injeção. Peças internas e externas de automóveis, aplicações elétricas e eletrônicas.", "ABS-PC-RM-5007-HT.pdf"],
      ["ABS-PC RM5007 FR", "Composto de PC e ABS para injeção, retardante de chama, livre de halogênio. Elétricos e eletrônicos, peças técnicas.", "ABS-PC-RM5007-FR-1.pdf"],
      ["ABS-PC RMT45", "Composto de ABS e PC para injeção. Peças internas e externas de automóveis, elétricos e eletrônicos.", "ABS-PC-RMT45.pdf"],
      ["ABS-PC RMT65", "Composto de ABS e PC para injeção. Peças internas e externas de automóveis, elétricos e eletrônicos.", "ABS-PC-RMT65.pdf"]
    ]
  },
  {
    id: "asa", name: "ASA", full: "Acrilonitrila Estireno Acrilato",
    desc: "Copolímero com excelente resistência às intempéries, mantendo a maioria das vantagens do ABS. Ótima retenção de propriedades físicas ao ar livre.",
    apps: ["Retrovisores automotivos", "Grade de radiador", "Perfil de janelas", "Pisos", "Telhas"],
    traits: ["Excelente resistência às intempéries", "Excelente processabilidade", "Resistência química", "Boa resistência ao impacto", "Boa resistência à temperatura"],
    segments: ["automotivo", "construcao"],
    props: ["uv", "impacto", "quimica", "temperatura"],
    grades: [
      ["ASA RM 913 UV", "Boa resistência ao impacto e a intempéries. Peças elétricas, eletrônicas, molduras e outros.", "ASA-RM-913-UV.pdf"],
      ["RECOEX RM 913 HF UV", "Extrusão, aditivado para resistência a intempéries. Coextrusão de chapas, perfis, telhas.", "RECOEX-RM-913-HF-UV.pdf"],
      ["ASA RM 941 UV", "Alta temperatura, resistente a intempéries. Peças automotivas, exterior e interior.", "ASA-RM-941-UV.pdf"]
    ]
  },
  {
    id: "pbt", name: "PBT e Compostos", full: "Polibutileno Tereftalato",
    desc: "Resistência à fadiga, propriedades elétricas, boa rigidez e tração. Pode ser composto com ABS, PET, PC e outros, reforçado com fibra de vidro e aditivado para chama e intempéries. As blendas PC/PBT estão em PC e Compostos.",
    apps: ["Conectores", "Maçaneta automotiva", "Moldura de farol", "Interruptores"],
    traits: ["Excelentes propriedades térmicas e mecânicas", "Excelente propriedade elétrica", "Boa resistência ao impacto e temperatura"],
    segments: ["automotivo", "eletro"],
    props: ["temperatura", "chama", "rigidez", "uv"],
    grades: [
      ["PBT RM 300 FV30", "Injeção, alta temperatura, reforçado com 30% de fibra de vidro. Peças automotivas, diversos.", "PBT-RM-300-FV30.pdf"],
      ["PBT RM 2306F V0", "Reforçado com fibra, aditivado para resistência a chama. Elétricos e eletrônicos.", "PBT-RM-2306F-V0.pdf"],
      ["PBT-PET RM 5000 UV FV30", "Blenda de PBT/PET, reforçada com fibra de vidro e aditivada para resistência a intempéries. Peças automotivas, diversos.", "PBT-PET-RM-5000-UV-FV30.pdf"]
    ]
  },
  {
    id: "pc", name: "PC", full: "Policarbonato",
    desc: "Polímero rígido e transparente, com excelente equilíbrio entre impacto, alta resistência térmica, transparência e estabilidade dimensional.",
    apps: ["Peças automotivas", "Eletroeletrônicos e celulares", "Registros", "Caixas de energia"],
    traits: ["Excelente propriedade mecânica", "Excelente propriedade térmica", "Cores diversas", "Excelente resistência ao impacto", "Boa resistência à temperatura"],
    segments: ["automotivo", "eletro", "construcao"],
    props: ["transparencia", "impacto", "temperatura", "uv"],
    grades: [
      ["PC RM 106U", "Propósitos gerais, resistência a UV. Elétricos e eletrônicos, perfis, diversos.", "PC-RM-106U.pdf"],
      ["PC RM 110U", "Propósitos gerais, resistência a UV. Elétricos e eletrônicos, perfis, diversos.", "PC-RM-110U.pdf"],
      ["PC RM 122U", "Alto fluxo, resistência a UV. Elétricos e eletrônicos, diversos.", "PC-RM-122U.pdf"],
      ["PC RM 1006F UV", "Propósitos gerais, retardante de chama e resistente a intempéries, isento de cloro e bromo. Elétricos e eletrônicos, diversos.", "PC-RM-1006F-UV.pdf"]
    ]
  },
  {
    id: "pc-compostos", name: "PC e Compostos", full: "Blendas de Policarbonato",
    desc: "Blendas PC/PBT, PC/PET, PC/ASA e PC/ABS em diversas concentrações, reforçadas com fibra de vidro, anti-chama ou resistentes a intempéries.",
    apps: ["Peças automotivas", "Eletroeletrônicos e celulares", "Saída de ar-condicionado de automóveis"],
    traits: ["Excelente propriedade mecânica", "Excelente propriedade térmica", "Cores diversas", "Excelente resistência ao impacto"],
    segments: ["automotivo", "eletro", "construcao"],
    props: ["temperatura", "impacto", "uv", "chama"],
    grades: [
      ["ASA-PC RM 615", "Alta temperatura, alto impacto, resistente a intempéries. Peças automotivas, uso externo.", "ASA-PC-RM-615.pdf"],
      ["ASA-PC RM 715", "Alta temperatura, alto impacto. Peças automotivas.", "ASA-PC-RM-715.pdf"],
      ["ASA-PC RM 720", "Alta temperatura, alto impacto, resistente a intempéries. Eletroeletrônicos e peças automotivas, uso externo e interno.", "ASA-PC-RM-720.pdf"],
      ["ASA-PC RM T50", "Alta temperatura, alto impacto, resistente a intempéries. Peças automotivas, uso externo.", "ASA-PC-RM-T50.pdf"],
      ["PC-PBT RM 50 FV10", "Composto de PC/PBT com 10% de fibra de vidro, para injeção. Peças internas e externas de automóveis.", "PC-PBT-RM-50-FV10.pdf"],
      ["PC-PBT RM 200", "Alto impacto, excelente processabilidade e resistência química. Elétricos e eletrônicos, partes automotivas.", "PC-PBT-RM-200.pdf"],
      ["PC-PBT RM 5000 UV", "Blenda de PC/PBT com boa resistência ao impacto, aditivada para resistência a intempéries. Peças automotivas, diversos.", "PC-PBT-RM-5000-UV.pdf"]
    ]
  },
  {
    id: "pmma", name: "PMMA", full: "Polimetilmetacrilato (acrílico)",
    desc: "Material rígido, transparente e resistente a riscos, com excelente resistência às intempéries em relação à maioria dos termoplásticos.",
    apps: ["Lanternas automotivas", "Giroflex", "Painéis e chapas de proteção", "Janelas de inspeção"],
    traits: ["Excelente resistência a intempéries", "Boa resistência térmica", "Cores diversas", "Resistência química e ao risco"],
    segments: ["automotivo", "eletro", "embalagens"],
    props: ["transparencia", "uv", "risco", "dureza"],
    grades: [
      ["PMMA RM 830", "Alta temperatura, injeção. Lentes automotivas, eletroeletrônicos, diversos.", "PMMA-RM-830.pdf"],
      ["PMMA RM 844M", "Alto fluxo, injeção. Embalagens, eletroeletrônicos, automotivo, diversos.", "PMMA-RM-844M.pdf"],
      ["PMMA RM 834M", "Alta temperatura, injeção. Lentes automotivas, eletroeletrônicos, diversos.", "PMMA-RM-834M.pdf"],
      ["PMMA RM 835", "Alta temperatura, injeção. Lentes automotivas, eletroeletrônicos, diversos.", "PMMA-RM-835.pdf"],
      ["PMMA RM 855HI", "Alto fluxo, injeção, modificado ao impacto. Automotivo, eletroeletrônicos, diversos.", "PMMA-RM-855HI.pdf"]
    ]
  },
  {
    // Linha nova (marketing, 04/12/2026). Fichas da LG Chem, em inglês. Sem fotos próprias ainda (photos: false).
    id: "poe", name: "POE", full: "Elastômero de Poliolefina",
    desc: "Largamente utilizado em compostos pela combinação de flexibilidade, resistência ao impacto, boa processabilidade e durabilidade.",
    apps: ["Solados de calçados", "Fios e cabos", "Filmes para embalagens", "Filmes de laminação", "Interior e exterior automotivo"],
    traits: ["Flexibilidade", "Resistência ao impacto", "Boa processabilidade", "Durabilidade"],
    segments: ["automotivo", "embalagens"],
    props: ["impacto"],
    photos: false, chips: false,
    grades: [
      ["POE LC100", "Copolímero de etileno e 1-octeno (plastômero de poliolefina), em conformidade com a norma FDA 21 CFR 177.1520. Solados, fios e cabos, filmes para embalagens.", "POE-LC100.pdf"],
      ["POE LC180", "Copolímero de etileno e 1-octeno, excelente modificador de impacto. Solados, fios e cabos, filmes para embalagens.", "POE-LC180.pdf"],
      ["POE LC670", "Copolímero de etileno e 1-octeno, excelente modificador de impacto para compostos automotivos, com reforço da resistência ao impacto em baixa temperatura. Interior e exterior automotivo.", "POE-LC670.pdf"],
      ["POE LF600S", "Copolímero de etileno e 1-octeno para filmes, com antioxidante e agente deslizante. Filmes de laminação e de embalagem.", "POE-LF600S.pdf"]
    ]
  },
  {
    id: "pom", name: "POM", full: "Polioximetileno (acetal)",
    desc: "Elevada rigidez, tenacidade, estabilidade dimensional, resistência à fadiga e ao creep, e excelente resistência à abrasão.",
    apps: ["Engrenagens", "Válvulas", "Interruptores", "Peças de máquinas de lavar"],
    traits: ["Excelente resistência à abrasão", "Fácil processabilidade", "Cores diversas"],
    segments: ["automotivo", "linha-branca"],
    props: ["rigidez", "abrasao", "quimica"],
    grades: [
      ["POM RM 102", "Resistência química, propósitos gerais. Elétricos e eletrônicos, automotivo.", "POM-RM-102.pdf"],
      ["POM RM 109 LD", "Resistência química, propósitos gerais. Elétricos e eletrônicos, automotivo.", "POM-RM-109-LD.pdf"]
    ]
  },
  {
    // Linha nova (marketing, 04/12/2026). As três fichas são "Informações Preliminares". Sem fotos próprias ainda.
    id: "pp", name: "PP Composto", full: "Compostos de Polipropileno",
    desc: "Compostos diversos para atendimento aos segmentos da construção civil, eletroeletrônico, automotivo e outros.",
    apps: ["Peças elétricas", "Peças automotivas", "Construção civil", "Eletrodomésticos"],
    traits: ["Retardante de chama", "Reforço com fibra de vidro", "Conformidade com a Diretiva RoHS"],
    segments: ["construcao", "eletro", "automotivo", "linha-branca"],
    props: ["chama", "rigidez"],
    photos: false, chips: false,
    grades: [
      ["PP RM C1094FR", "Polipropileno com retardante de chama (UL 94 V0), em conformidade com a Diretiva RoHS. Peças elétricas, automotivo.", "PP-RM-C1094FR.pdf"],
      ["PP RM C1097FR", "Polipropileno anti-chama (UL 94 V0), Glow Wire 850 °C. Peças elétricas, construção civil, diversos.", "PP-RM-C1097FR.pdf"],
      ["PP RM HI 1100 FV30", "Polipropileno com 30% de fibra de vidro. Peças diversas, automotivo, eletrodomésticos.", "PP-RM-HI-1100-FV30.pdf"]
    ]
  },
  {
    // Linha nova (marketing, 04/12/2026): TPU da marca REMOTHANE. Sem fotos próprias ainda.
    id: "tpu", name: "REMOTHANE", full: "Poliuretano Termoplástico (TPU)",
    desc: "Para a indústria calçadista, automotiva, de eletrônicos e outras aplicações diversas que tenham requisito de flexibilidade e resistência à abrasão, entre outros.",
    apps: ["Calçados e solados", "Selos", "Fios e cabos", "Tubos", "Brinco bovino"],
    traits: ["Flexibilidade", "Resistência à abrasão", "Excelente elasticidade", "Resistência a óleo", "Boa resistência a baixa temperatura"],
    segments: ["automotivo", "eletro"],
    props: ["uv"],
    photos: false, chips: false,
    grades: [
      ["REMOTHANE S 155", "Rápida cristalização, boa transparência e boa resistência à abrasão. Dureza 57 Shore D. Calçados, selos e outros.", "REMOTHANE-S-155.pdf"],
      ["REMOTHANE S 160L", "Boa resistência a baixa temperatura e a óleo, excelente elasticidade e resistência à abrasão. Dureza 98 Shore A. Calçados, selos e outros.", "REMOTHANE-S-160L.pdf"],
      ["REMOTHANE S 170L UV", "Boa resistência a baixa temperatura e a óleo, excelente elasticidade e resistência à abrasão, aditivado para resistência a intempéries. Dureza 70 Shore A. Calçados, selos e outros.", "REMOTHANE-S-170L-UV.pdf"],
      ["REMOTHANE S 180L", "Boa resistência a baixa temperatura e a óleo, excelente elasticidade e resistência à abrasão. Dureza 82 Shore A. Calçados, selos e outros.", "REMOTHANE-S-180L.pdf"],
      ["REMOTHANE S 190", "Boa resistência a baixa temperatura e a óleo, excelente elasticidade e resistência à abrasão. Dureza 92 Shore A. Calçados, selos e outros.", "REMOTHANE-S-190.pdf"],
      ["REMOTHANE S 190L", "Boa resistência a baixa temperatura e a óleo, excelente elasticidade e resistência à abrasão. Dureza 92 Shore A. Calçados, selos e outros.", "REMOTHANE-S-190L.pdf"],
      ["REMOTHANE S 265", "Boa flexibilidade a baixa temperatura. Dureza 68 Shore A. Calçados, compostos e outros.", "REMOTHANE-S-265.pdf"],
      ["REMOTHANE S 895L", "Boa resistência a baixa temperatura e excelentes propriedades mecânicas. Dureza 95 Shore A. Brinco bovino, fios e cabos, tubos e injeção de itens diversos.", "REMOTHANE-S-895L.pdf"],
      ["REMOTHANE EX711L", "TPU expandido de baixa densidade, com resistência à abrasão, resistência química e excelente propriedade mecânica. Calçados (solas) e outros.", "REMOTHANE-EX711L.pdf"]
    ]
  },
  {
    id: "san", name: "SAN", full: "Estireno Acrilonitrila",
    desc: "Excelente transparência e brilho, resistente a impacto e a produtos químicos.",
    apps: ["Prateleiras de geladeira", "Ventiladores", "Potes de alimentos", "Embalagens cosméticas", "Eletrodomésticos"],
    traits: ["Excelente transparência", "Excelente processabilidade", "Cores diversas", "Boa resistência ao impacto", "Excelente resistência química"],
    segments: ["linha-branca", "embalagens"],
    props: ["transparencia", "quimica"],
    grades: [
      ["SAN RM 250", "Alta transparência e rigidez, levemente azulado. Copos, jarras, eletrodomésticos e aplicações diversas.", "SAN-RM-250.pdf"],
      ["SAN RM 550", "Alta transparência e rigidez. Utilidades domésticas não elétricas, embalagens cosméticas, outros.", "SAN-RM-550.pdf"]
    ]
  }
];

// Fichas técnicas: PDFs do site oficial, mais as 17 enviadas pelo marketing em 04/12/2026 (ABS-PC RM 5007 HT, REMOTHANE, POE e PP). A contagem de fichas é o número de grades da linha.
window.REMO_TDS = "assets/fichas/"; // fichas técnicas hospedadas no próprio site (copiadas do site antigo em 2026-12-03)
window.REMO_MATERIALS.forEach(m => { m.sheets = m.grades.length; });
