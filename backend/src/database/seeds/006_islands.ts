import type { Knex } from "knex";

// Real photos, Wikimedia Commons — same source used by the Nocturne design
// mockup (see docs/design-system/nocturne.md in the mobile repo).
function commonsUrl(filename: string): string {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=900`;
}

export async function seed(knex: Knex): Promise<void> {
  await knex("islands").del();

  await knex("islands").insert([
    {
      name: "Fogo",
      main_town: "Chã das Caldeiras",
      featured: true,
      photo_url: commonsUrl("Cape Verde Pico do Fogo wide.jpg"),
    },
    {
      name: "Santo Antão",
      main_town: "Ribeira Grande",
      featured: true,
      photo_url: commonsUrl("Fontainhas, Santo Antao, Cabo Verde 2017-04 --2.jpg"),
    },
    {
      name: "Sal",
      main_town: "Santa Maria",
      featured: true,
      photo_url: commonsUrl("Sal SantaMaria.jpg"),
    },
    {
      name: "São Vicente",
      main_town: "Mindelo",
      featured: true,
      photo_url: commonsUrl("Mindelo (S Vicente, Cabo Verde).JPG"),
    },
    {
      name: "Santiago",
      main_town: "Praia · Tarrafal",
      featured: true,
      photo_url: commonsUrl("City of Tarrafal Santiago CV.jpg"),
    },
    {
      name: "Boa Vista",
      main_town: "Sal Rei",
      featured: true,
      photo_url: commonsUrl("Aerial-Sal-Reis-Cape-Verde-2012.JPG"),
    },
    {
      name: "Maio",
      main_town: "Vila do Maio",
      featured: false,
      photo_url: commonsUrl("Praia de Cabral.JPG"),
    },
    {
      name: "Brava",
      main_town: "Nova Sintra",
      featured: false,
      photo_url: commonsUrl("Fontainhas (Cabo Verde).JPG"),
    },
    {
      name: "São Nicolau",
      main_town: "Ribeira Brava",
      featured: false,
      photo_url: commonsUrl("View Ribeira Brava São Nicolau, Cabo Verde.jpg"),
    },
  ]);
}
