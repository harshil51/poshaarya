const database = require('../src/config/database');

async function main() {
  await database.connect();
  const prisma = database.getClient();
  const foodCount = await prisma.food.count();
  const catCount = await prisma.foodCategory.count();
  const foods = await prisma.food.findMany({
    take: 5,
    include: {
      category: true,
      foodVersions: { include: { nutritionalInfo: true } }
    }
  });
  console.log({ foodCount, catCount, sampleFoods: foods });
}

main().catch(console.error).finally(() => process.exit());
