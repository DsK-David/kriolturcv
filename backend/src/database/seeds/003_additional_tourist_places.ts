import { Knex } from "knex";
import * as fs from "fs";
import * as path from "path";

/**
 * Seed adicional com 32 novos lugares turísticos de Cabo Verde
 * Processados do arquivo places.sql com validação de coordenadas e detecção de duplicatas
 *
 * Distribuição:
 * - Santiago: 13 lugares
 * - Fogo: 6 lugares
 * - Santo Antão: 7 lugares
 * - São Nicolau: 5 lugares
 * - Maio: 1 lugar
 *
 * Categorias: praia (2), montanha (3), historia (2), cultura (19), natureza (6)
 */

export async function seed(knex: Knex): Promise<void> {
  // Ler dados processados (caminho absoluto)
  const processedDataPath = path.join(
    __dirname,
    "../../../scripts/processed-places.json"
  );
  const data = JSON.parse(fs.readFileSync(processedDataPath, "utf-8"));
  const validPlaces = data.valid;

  console.log(
    `\n🌍 Inserindo ${validPlaces.length} novos lugares turísticos de Cabo Verde...\n`
  );

  // Transformar para formato do banco
  const places = validPlaces.map((place: any) => ({
    name: place.name,
    island: place.island,
    category: place.category,
    latitude: place.latitude,
    longitude: place.longitude,
    description: place.description,
    image_url: place.image_url,
    likes: 0,
    rating: 0,
    opening_hours: null,
    entry_price: null,
    created_at: knex.fn.now(),
    updated_at: knex.fn.now(),
  }));

  // Inserir lugares (ignora se já existir nome duplicado)
  for (const place of places) {
    try {
      const existing = await knex("tourist_places")
        .where("name", place.name)
        .first();

      if (!existing) {
        await knex("tourist_places").insert(place);
        console.log(`✅ ${place.name} (${place.island}) - ${place.category}`);
      } else {
        console.log(`⏭️  ${place.name} - já existe`);
      }
    } catch (error) {
      console.error(`❌ Erro ao inserir ${place.name}:`, error);
    }
  }

  console.log(`\n✨ Seed concluído! Total: ${validPlaces.length} lugares\n`);

  // Estatísticas finais
  const total = await knex("tourist_places").count("* as count").first();
  console.log(`📊 Total de lugares no banco: ${total?.count}\n`);
}
