import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

interface FakeStoreProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}

async function main() {
  console.log("Fetching products from FakeStore API...");
  const response = await fetch("https://fakestoreapi.com/products");
  const products: FakeStoreProduct[] = await response.json();

  console.log(`Fetched ${products.length} products. Inserting into database...`);

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {
        title: product.title,
        price: product.price,
        description: product.description,
        category: product.category,
        image: product.image,
        ratingRate: product.rating.rate,
        ratingCount: product.rating.count,
      },
      create: {
        id: product.id,
        title: product.title,
        price: product.price,
        description: product.description,
        category: product.category,
        image: product.image,
        ratingRate: product.rating.rate,
        ratingCount: product.rating.count,
      },
    });
  }

  const count = await prisma.product.count();
  console.log(`Successfully seeded ${count} products into the database.`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });