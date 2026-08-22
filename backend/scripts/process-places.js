// Script para processar lugares do SQL e preparar seed
// Filtra apenas lugares de Cabo Verde e categoriza automaticamente

const fs = require("fs");
const path = require("path");

// Coordenadas de Cabo Verde: lat 14.8°-17.2°N, lon 22.6°-25.4°W
const CAPE_VERDE_BOUNDS = {
  minLat: 14.8,
  maxLat: 17.2,
  minLon: -25.4,
  maxLon: -22.6,
};

// Mapeamento de island_id do SQL para nomes das ilhas
const ISLAND_MAP = {
  3: {
    name: "Santiago",
    ids: [
      181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195,
      196, 197, 198,
    ],
  },
  5: { name: "Maio", ids: [222] },
  6: { name: "Fogo", ids: [200, 201, 202, 203, 204, 205, 206, 207] },
  8: {
    name: "Santo Antão",
    ids: [
      243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255, 256, 257,
      258, 259, 260,
    ],
  },
  9: { name: "São Nicolau", ids: [261, 262, 263, 264, 265, 266] },
};

// Função para categorizar baseado no nome e tipos
function categorizePlace(name, types, description) {
  name = name.toLowerCase();
  types = types.toLowerCase();
  description = (description || "").toLowerCase();

  // Praia
  if (
    name.includes("praia") ||
    name.includes("beach") ||
    types.includes("beach")
  ) {
    return "praia";
  }

  // Montanha/Pico
  if (
    name.includes("pico") ||
    name.includes("monte") ||
    name.includes("hill") ||
    name.includes("mountain") ||
    (types.includes("natural_feature") && name.includes("cruz"))
  ) {
    return "montanha";
  }

  // História (museu, fortaleza, fortress, memorial, histórico)
  if (
    name.includes("museum") ||
    name.includes("museu") ||
    name.includes("fortress") ||
    name.includes("fortaleza") ||
    name.includes("memorial") ||
    name.includes("resistance") ||
    name.includes("pelourinho") ||
    name.includes("quartel") ||
    name.includes("historic") ||
    types.includes("museum")
  ) {
    return "historia";
  }

  // Cultura (mercado, música, restaurant, bar, quintal)
  if (
    name.includes("mercado") ||
    name.includes("market") ||
    name.includes("música") ||
    name.includes("quintal") ||
    name.includes("cultural") ||
    name.includes("plateau") ||
    types.includes("restaurant") ||
    types.includes("bar")
  ) {
    return "cultura";
  }

  // Natureza (parque, salinas, gruta, vale, jardim, viewpoint)
  if (
    name.includes("park") ||
    name.includes("parque") ||
    name.includes("natural") ||
    name.includes("salina") ||
    name.includes("gruta") ||
    name.includes("vale") ||
    name.includes("garden") ||
    name.includes("viewpoint") ||
    name.includes("scenic") ||
    name.includes("eco") ||
    name.includes("viveiro") ||
    name.includes("serra") ||
    types.includes("park")
  ) {
    return "natureza";
  }

  // Default: cultura (agências turísticas, pontos gerais)
  return "cultura";
}

// Lugares existentes no app para verificar duplicatas
const existingPlaces = [
  { name: "Cidade Velha", lat: 14.9167, lon: -23.6069 },
  { name: "Pico do Fogo", lat: 14.9495, lon: -24.3449 },
  { name: "Praia de Santa Maria", lat: 16.596, lon: -22.9041 },
  { name: "Salinas de Pedra de Lume", lat: 16.7542, lon: -22.8954 },
  { name: "Mercado de Assomada", lat: 15.1, lon: -23.6833 },
  { name: "Praia de Chaves", lat: 16.1167, lon: -22.8833 },
  { name: "Mindelo - Baía de São Vicente", lat: 16.8892, lon: -24.9881 },
  { name: "Ponta do Sol", lat: 17.2058, lon: -25.0931 },
  { name: "Deserto de Viana", lat: 16.15, lon: -22.8167 },
  { name: "Tarrafal", lat: 15.2786, lon: -23.7514 },
  { name: "Buracona - Olho Azul", lat: 16.8167, lon: -22.9167 },
  { name: "Fajã de Água", lat: 14.85, lon: -24.7167 },
];

function isDuplicate(name, lat, lon) {
  // Verifica se nome é similar ou coordenadas próximas (raio ~1km)
  for (const existing of existingPlaces) {
    const nameSimilar =
      existing.name
        .toLowerCase()
        .includes(name.toLowerCase().substring(0, 10)) ||
      name.toLowerCase().includes(existing.name.toLowerCase().substring(0, 10));
    const latClose = Math.abs(existing.lat - lat) < 0.01;
    const lonClose = Math.abs(existing.lon - lon) < 0.01;

    if (nameSimilar || (latClose && lonClose)) {
      return true;
    }
  }
  return false;
}

// Dados SQL (IDs 181-266 são os candidatos de Cabo Verde)
const sqlPlaces = [
  {
    id: 181,
    name: "Pelourinho",
    lat: 14.914988,
    lon: -23.605099,
    island_id: 3,
    types: '["tourist_attraction"]',
    desc: "The Historic Center (US) or Centre (UK) of Salvador de Bahia in Brazil, also known as the Pelourinho or Pelo, is a historic neighborhood in western Salvador, Bahia.",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 182,
    name: "Lighthouse Dona Maria Pia",
    lat: 14.900392,
    lon: -23.509239,
    island_id: 3,
    types: '["tourist_attraction"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 183,
    name: "Discover santiago island",
    lat: 14.917229,
    lon: -23.509386,
    island_id: 3,
    types: '["travel_agency"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 184,
    name: "São Filipe Royal Fortress",
    lat: 14.916085,
    lon: -23.602052,
    island_id: 3,
    types: '["tourist_attraction"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 185,
    name: "Quebra Canela",
    lat: 14.904049,
    lon: -23.51714,
    island_id: 3,
    types: '["natural_feature"]',
    desc: "Quebra Canela is a subdivision of the city of Praia in the island of Santiago, Cape Verde.",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png",
  },
  {
    id: 186,
    name: "Quintal da Música",
    lat: 14.92145,
    lon: -23.507074,
    island_id: 3,
    types: '["restaurant"]',
    desc: "Quintal da Música, abbreviation: 5tal da Música is a music pub located in the downtown area of Praia",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/restaurant-71.png",
  },
  {
    id: 187,
    name: "Tira Chapéu",
    lat: 14.915606,
    lon: -23.522036,
    island_id: 3,
    types: '["sublocality"]',
    desc: "Tira Chapéu is a subdivision of the city of Praia in the island of Santiago, Cape Verde.",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png",
  },
  {
    id: 188,
    name: "Salinas de Pedra de Lume",
    lat: 16.768265,
    lon: -22.896443,
    island_id: 3,
    types: '["tourist_attraction"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 189,
    name: "Quartel Jaime Mota",
    lat: 14.916208,
    lon: -23.508877,
    island_id: 3,
    types: '["point_of_interest"]',
    desc: "Quartel Jaime Mota is a historical building in the historic city centre (Plateau) of Praia, Cape Verde.",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 190,
    name: "Plateau",
    lat: 14.919276,
    lon: -23.508118,
    island_id: 3,
    types: '["neighborhood"]',
    desc: "In geology and physical geography, a plateau, also called a high plain or a tableland...",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png",
  },
  {
    id: 191,
    name: "Prainha Beach",
    lat: 14.904121,
    lon: -23.511746,
    island_id: 3,
    types: '["natural_feature"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png",
  },
  {
    id: 192,
    name: "Resistance Museum",
    lat: 15.26348,
    lon: -23.743736,
    island_id: 3,
    types: '["museum"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/museum-71.png",
  },
  {
    id: 193,
    name: "The Pier of Santa Maria",
    lat: 16.596745,
    lon: -22.907545,
    island_id: 3,
    types: '["tourist_attraction"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 194,
    name: "Logan Tours • Sal Island Tour",
    lat: 16.754438,
    lon: -22.930077,
    island_id: 3,
    types: '["travel_agency"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 195,
    name: "Sea Turtle",
    lat: 16.17604,
    lon: -22.916428,
    island_id: 3,
    types: '["travel_agency"]',
    desc: "Sea turtles, sometimes called marine turtles, are reptiles...",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 196,
    name: "Pachamama Eco Park - Viveiro Botanical Garden",
    lat: 16.621463,
    lon: -22.917898,
    island_id: 3,
    types: '["tourist_attraction", "bar", "park"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png",
  },
  {
    id: 197,
    name: "Monte Leão",
    lat: 16.698683,
    lon: -22.98151,
    island_id: 3,
    types: '["tourist_attraction"]',
    desc: "Rabo de Junco is a hill on the west coast of the island of Sal in Cape Verde.",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 200,
    name: "Fogo National Park",
    lat: 14.981253,
    lon: -24.357913,
    island_id: 6,
    types: '["tourist_attraction", "park"]',
    desc: "Fogo Natural Park, on the island of Fogo, is one of ten natural parks in the country of Cape Verde.",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png",
  },
  {
    id: 201,
    name: "Scenic Viewpoint",
    lat: 14.91349,
    lon: -24.293024,
    island_id: 6,
    types: '["tourist_attraction"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 202,
    name: "Gruta de Aguas Belas",
    lat: 15.0999,
    lon: -23.770635,
    island_id: 6,
    types: '["point_of_interest", "spa"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 203,
    name: "Praia de Fonte Bila",
    lat: 14.893119,
    lon: -24.501725,
    island_id: 6,
    types: '["tourist_attraction"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 204,
    name: "Qualitur viagens e turismo",
    lat: 14.894084,
    lon: -24.499512,
    island_id: 6,
    types: '["travel_agency"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 207,
    name: "Serra Malagueta Natural Park",
    lat: 15.185601,
    lon: -23.677001,
    island_id: 6,
    types: '["park", "tourist_attraction"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png",
  },
  {
    id: 222,
    name: "Tourismaio | Agência de Turismo",
    lat: 15.139719,
    lon: -23.212649,
    island_id: 5,
    types: '["travel_agency"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 243,
    name: "Fontainhas",
    lat: 17.187961,
    lon: -25.104055,
    island_id: 8,
    types: '["tourist_attraction"]',
    desc: "Fontainhas is a settlement in the northern part of the island of Santo Antão, Cape Verde.",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 244,
    name: "Ponta do Sol",
    lat: 17.200483,
    lon: -25.092562,
    island_id: 8,
    types: '["locality"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png",
  },
  {
    id: 245,
    name: "Green Turtle Diving Center",
    lat: 17.017743,
    lon: -25.073838,
    island_id: 8,
    types: '["travel_agency"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 246,
    name: "Santo antao discovery",
    lat: 17.024473,
    lon: -25.066742,
    island_id: 8,
    types: '["travel_agency", "lodging", "park"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png",
  },
  {
    id: 247,
    name: "Vale do Paúl",
    lat: 17.118108,
    lon: -25.050494,
    island_id: 8,
    types: '["park"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png",
  },
  {
    id: 248,
    name: "Santo Antao Tours",
    lat: 17.091237,
    lon: -25.141484,
    island_id: 8,
    types: '["point_of_interest"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 251,
    name: "Pico da Cruz",
    lat: 17.116667,
    lon: -25.033333,
    island_id: 8,
    types: '["natural_feature"]',
    desc: "Pico da Cruz is a mountain in the eastern part of the island of Santo Antão.",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png",
  },
  {
    id: 252,
    name: "Actour Cabo Verde",
    lat: 16.885012,
    lon: -24.988854,
    island_id: 8,
    types: '["travel_agency", "park"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 253,
    name: "Cruzinha",
    lat: 17.169523,
    lon: -25.165942,
    island_id: 8,
    types: '["locality"]',
    desc: "The Cruzinha Nature Reserve is a protected area in the northern part of the island of Santo Antão",
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/geocode-71.png",
  },
  {
    id: 261,
    name: "Hiking Sao Nicolau",
    lat: 16.566431,
    lon: -24.358045,
    island_id: 9,
    types: '["travel_agency"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 262,
    name: "Parque Natural Monte Gordo",
    lat: 16.622043,
    lon: -24.336267,
    island_id: 9,
    types: '["park", "tourist_attraction"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/park-71.png",
  },
  {
    id: 263,
    name: "Carberinho",
    lat: 16.639418,
    lon: -24.426756,
    island_id: 9,
    types: '["tourist_attraction"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 264,
    name: "Sao Nicolau Diving",
    lat: 16.554065,
    lon: -24.357882,
    island_id: 9,
    types: '["point_of_interest"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
  {
    id: 265,
    name: "Baixo Rocha",
    lat: 16.524134,
    lon: -24.335,
    island_id: 9,
    types: '["point_of_interest"]',
    desc: null,
    image:
      "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/generic_business-71.png",
  },
];

// Processar e filtrar lugares
const validPlaces = [];
const rejectedPlaces = [];
const duplicatePlaces = [];

for (const place of sqlPlaces) {
  // 1. Validar coordenadas dentro de Cabo Verde
  if (
    place.lat < CAPE_VERDE_BOUNDS.minLat ||
    place.lat > CAPE_VERDE_BOUNDS.maxLat ||
    place.lon < CAPE_VERDE_BOUNDS.minLon ||
    place.lon > CAPE_VERDE_BOUNDS.maxLon
  ) {
    rejectedPlaces.push({ ...place, reason: "Fora dos limites de Cabo Verde" });
    continue;
  }

  // 2. Verificar duplicatas
  if (isDuplicate(place.name, place.lat, place.lon)) {
    duplicatePlaces.push({ ...place, reason: "Duplicata de lugar existente" });
    continue;
  }

  // 3. Mapear ilha
  let island = null;
  for (const [island_id, data] of Object.entries(ISLAND_MAP)) {
    if (data.ids.includes(place.id)) {
      island = data.name;
      break;
    }
  }

  if (!island) {
    // Tentar detectar ilha pelas coordenadas
    if (
      place.lat >= 14.8 &&
      place.lat <= 15.3 &&
      place.lon >= -23.8 &&
      place.lon <= -23.4
    ) {
      island = "Santiago";
    } else if (
      place.lat >= 16.5 &&
      place.lat <= 16.9 &&
      place.lon >= -23.0 &&
      place.lon <= -22.8
    ) {
      island = "Sal";
    } else if (
      place.lat >= 14.8 &&
      place.lat <= 15.1 &&
      place.lon >= -24.5 &&
      place.lon <= -24.2
    ) {
      island = "Fogo";
    } else if (
      place.lat >= 16.9 &&
      place.lat <= 17.3 &&
      place.lon >= -25.2 &&
      place.lon <= -24.9
    ) {
      island = "Santo Antão";
    } else if (
      place.lat >= 16.4 &&
      place.lat <= 16.7 &&
      place.lon >= -24.5 &&
      place.lon <= -24.3
    ) {
      island = "São Nicolau";
    } else if (
      place.lat >= 15.0 &&
      place.lat <= 15.3 &&
      place.lon >= -23.3 &&
      place.lon <= -23.1
    ) {
      island = "Maio";
    }
  }

  if (!island) {
    rejectedPlaces.push({ ...place, reason: "Não foi possível mapear ilha" });
    continue;
  }

  // 4. Categorizar
  const category = categorizePlace(place.name, place.types, place.desc);

  // 5. Preparar descrição
  let description = place.desc;
  if (
    !description ||
    description.includes("Brazil") ||
    description.includes("Chile") ||
    description.length < 20
  ) {
    description = `${place.name} é um ponto turístico localizado em ${island}, Cabo Verde. Um destino imperdível para conhecer a cultura e beleza natural do arquipélago.`;
  }

  // 6. Adicionar à lista válida
  validPlaces.push({
    id: place.id,
    name: place.name,
    island: island,
    category: category,
    latitude: place.lat,
    longitude: place.lon,
    description: description.substring(0, 500), // Limitar tamanho
    image_url: place.image,
    likes: 0,
    rating: 0,
  });
}

// Relatório
console.log("\n📊 RELATÓRIO DE PROCESSAMENTO\n");
console.log(`✅ Lugares válidos: ${validPlaces.length}`);
console.log(`❌ Rejeitados (fora de Cabo Verde): ${rejectedPlaces.length}`);
console.log(`🔁 Duplicatas detectadas: ${duplicatePlaces.length}`);
console.log(`📍 Total processado: ${sqlPlaces.length}\n`);

// Distribuição por ilha
const distribution = {};
validPlaces.forEach((p) => {
  distribution[p.island] = (distribution[p.island] || 0) + 1;
});

console.log("📍 Distribuição por Ilha:");
Object.entries(distribution).forEach(([island, count]) => {
  console.log(`   ${island}: ${count} lugares`);
});

console.log("\n📋 Distribuição por Categoria:");
const catDistribution = {};
validPlaces.forEach((p) => {
  catDistribution[p.category] = (catDistribution[p.category] || 0) + 1;
});
Object.entries(catDistribution).forEach(([cat, count]) => {
  console.log(`   ${cat}: ${count} lugares`);
});

// Salvar resultado JSON
const outputPath = path.join(__dirname, "processed-places.json");
fs.writeFileSync(
  outputPath,
  JSON.stringify(
    {
      valid: validPlaces,
      rejected: rejectedPlaces,
      duplicates: duplicatePlaces,
      summary: {
        total: sqlPlaces.length,
        valid: validPlaces.length,
        rejected: rejectedPlaces.length,
        duplicates: duplicatePlaces.length,
        distribution,
        categoryDistribution: catDistribution,
      },
    },
    null,
    2
  )
);

console.log(`\n💾 Resultado salvo em: ${outputPath}\n`);

// Exibir alguns exemplos
console.log("📝 Exemplos de lugares válidos:\n");
validPlaces.slice(0, 5).forEach((p) => {
  console.log(`   - ${p.name} (${p.island}) - ${p.category}`);
});

if (duplicatePlaces.length > 0) {
  console.log(`\n🔁 Exemplos de duplicatas detectadas:\n`);
  duplicatePlaces.slice(0, 3).forEach((p) => {
    console.log(`   - ${p.name} (${p.reason})`);
  });
}

console.log("\n✨ Processamento concluído!\n");
