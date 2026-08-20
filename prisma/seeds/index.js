const database = require('../../src/config/database');

const categories = [
  { name: 'Staples & Grains', slug: 'staples-grains', iconUrl: '🌾' },
  { name: 'Dals & Curries', slug: 'dals-curries', iconUrl: '🍲' },
  { name: 'Dairy & Eggs', slug: 'dairy-eggs', iconUrl: '🥛' },
  { name: 'Poultry & Meat', slug: 'poultry-meat', iconUrl: '🍗' },
  { name: 'Fruits & Veggies', slug: 'fruits-veggies', iconUrl: '🍎' },
  { name: 'Snacks & Beverages', slug: 'snacks-beverages', iconUrl: '🍵' },
  { name: 'High Protein', slug: 'high-protein', iconUrl: '💪' },
];

const foodsSeed = [
  {
    name: 'Whole Wheat Roti',
    brandName: 'Generic',
    categorySlug: 'staples-grains',
    servingSize: 1,
    servingUnit: 'roti (40g)',
    foodType: 'GENERIC',
    nutrition: { calories: 104, protein: 3.1, carbs: 22.0, fat: 0.5, fiber: 2.8, sugar: 0.2, sodium: 120 }
  },
  {
    name: 'Cooked White Rice',
    brandName: 'Generic',
    categorySlug: 'staples-grains',
    servingSize: 1,
    servingUnit: 'bowl (150g)',
    foodType: 'GENERIC',
    nutrition: { calories: 195, protein: 4.1, carbs: 43.0, fat: 0.4, fiber: 0.6, sugar: 0.1, sodium: 2 }
  },
  {
    name: 'Cooked Brown Rice',
    brandName: 'Generic',
    categorySlug: 'staples-grains',
    servingSize: 1,
    servingUnit: 'bowl (150g)',
    foodType: 'GENERIC',
    nutrition: { calories: 168, protein: 3.8, carbs: 36.0, fat: 1.4, fiber: 2.7, sugar: 0.3, sodium: 3 }
  },
  {
    name: 'Yellow Dal Tadka',
    brandName: 'Generic',
    categorySlug: 'dals-curries',
    servingSize: 1,
    servingUnit: 'bowl (200g)',
    foodType: 'GENERIC',
    nutrition: { calories: 180, protein: 9.5, carbs: 24.0, fat: 5.2, fiber: 4.5, sugar: 1.2, sodium: 450 }
  },
  {
    name: 'Paneer Butter Masala',
    brandName: 'Generic',
    categorySlug: 'dals-curries',
    servingSize: 1,
    servingUnit: 'bowl (200g)',
    foodType: 'GENERIC',
    nutrition: { calories: 340, protein: 12.0, carbs: 14.0, fat: 26.0, fiber: 2.1, sugar: 3.5, sodium: 580 }
  },
  {
    name: 'Grilled Chicken Breast',
    brandName: 'Generic',
    categorySlug: 'poultry-meat',
    servingSize: 100,
    servingUnit: 'g',
    foodType: 'GENERIC',
    nutrition: { calories: 165, protein: 31.0, carbs: 0.0, fat: 3.6, fiber: 0.0, sugar: 0.0, sodium: 74 }
  },
  {
    name: 'Boiled Egg',
    brandName: 'Generic',
    categorySlug: 'dairy-eggs',
    servingSize: 1,
    servingUnit: 'large egg (50g)',
    foodType: 'GENERIC',
    nutrition: { calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0.0, sugar: 0.6, sodium: 62 }
  },
  {
    name: 'Whole Milk',
    brandName: 'Generic',
    categorySlug: 'dairy-eggs',
    servingSize: 1,
    servingUnit: 'glass (250ml)',
    foodType: 'GENERIC',
    nutrition: { calories: 152, protein: 8.1, carbs: 12.0, fat: 8.0, fiber: 0.0, sugar: 12.0, sodium: 105 }
  },
  {
    name: 'Rolled Oats Porridge',
    brandName: 'Generic',
    categorySlug: 'staples-grains',
    servingSize: 1,
    servingUnit: 'bowl (250g)',
    foodType: 'GENERIC',
    nutrition: { calories: 215, protein: 7.5, carbs: 38.0, fat: 3.8, fiber: 5.0, sugar: 1.1, sodium: 4 }
  },
  {
    name: 'Plain Masala Dosa',
    brandName: 'Generic',
    categorySlug: 'staples-grains',
    servingSize: 1,
    servingUnit: 'dosa (120g)',
    foodType: 'GENERIC',
    nutrition: { calories: 240, protein: 4.8, carbs: 39.0, fat: 7.5, fiber: 2.2, sugar: 0.8, sodium: 320 }
  },
  {
    name: 'Steamed Idli',
    brandName: 'Generic',
    categorySlug: 'staples-grains',
    servingSize: 2,
    servingUnit: 'idlis (100g)',
    foodType: 'GENERIC',
    nutrition: { calories: 130, protein: 4.0, carbs: 26.0, fat: 0.8, fiber: 1.5, sugar: 0.4, sodium: 180 }
  },
  {
    name: 'Fresh Red Apple',
    brandName: 'Generic',
    categorySlug: 'fruits-veggies',
    servingSize: 1,
    servingUnit: 'medium (180g)',
    foodType: 'GENERIC',
    nutrition: { calories: 95, protein: 0.5, carbs: 25.0, fat: 0.3, fiber: 4.4, sugar: 19.0, sodium: 2 }
  },
  {
    name: 'Ripe Banana',
    brandName: 'Generic',
    categorySlug: 'fruits-veggies',
    servingSize: 1,
    servingUnit: 'medium (118g)',
    foodType: 'GENERIC',
    nutrition: { calories: 105, protein: 1.3, carbs: 27.0, fat: 0.4, fiber: 3.1, sugar: 14.0, sodium: 1 }
  },
  {
    name: 'Raw Almonds',
    brandName: 'Generic',
    categorySlug: 'high-protein',
    servingSize: 1,
    servingUnit: 'handful (30g)',
    foodType: 'GENERIC',
    nutrition: { calories: 173, protein: 6.3, carbs: 6.1, fat: 15.0, fiber: 3.7, sugar: 1.2, sodium: 1 }
  },
  {
    name: 'Greek Yogurt Plain',
    brandName: 'Generic',
    categorySlug: 'high-protein',
    servingSize: 1,
    servingUnit: 'cup (170g)',
    foodType: 'GENERIC',
    nutrition: { calories: 100, protein: 17.0, carbs: 6.0, fat: 0.7, fiber: 0.0, sugar: 6.0, sodium: 60 }
  },
  {
    name: 'Mixed Garden Salad',
    brandName: 'Generic',
    categorySlug: 'fruits-veggies',
    servingSize: 1,
    servingUnit: 'bowl (150g)',
    foodType: 'GENERIC',
    nutrition: { calories: 45, protein: 1.8, carbs: 8.5, fat: 0.5, fiber: 3.2, sugar: 4.1, sodium: 40 }
  },
  {
    name: 'Chhole Curry (Chickpeas)',
    brandName: 'Generic',
    categorySlug: 'dals-curries',
    servingSize: 1,
    servingUnit: 'bowl (200g)',
    foodType: 'GENERIC',
    nutrition: { calories: 260, protein: 11.5, carbs: 36.0, fat: 8.0, fiber: 7.2, sugar: 3.0, sodium: 520 }
  },
  {
    name: 'Rajma Masala (Kidney Beans)',
    brandName: 'Generic',
    categorySlug: 'dals-curries',
    servingSize: 1,
    servingUnit: 'bowl (200g)',
    foodType: 'GENERIC',
    nutrition: { calories: 245, protein: 12.0, carbs: 35.0, fat: 6.5, fiber: 8.0, sugar: 2.8, sodium: 490 }
  }
];

async function seed() {
  await database.connect();
  const prisma = database.getClient();
  console.log('Seeding Food Categories & Verified Foods...');

  const categoryMap = {};
  for (const cat of categories) {
    const record = await prisma.foodCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, iconUrl: cat.iconUrl },
      create: { name: cat.name, slug: cat.slug, iconUrl: cat.iconUrl }
    });
    categoryMap[cat.slug] = record.id;
  }

  for (const foodData of foodsSeed) {
    const categoryId = categoryMap[foodData.categorySlug] || null;
    
    // Check existing
    const existing = await prisma.food.findFirst({
      where: { name: foodData.name }
    });

    if (existing) {
      await prisma.food.update({
        where: { id: existing.id },
        data: { isVerified: true, categoryId }
      });
      continue;
    }

    await prisma.food.create({
      data: {
        name: foodData.name,
        brandName: foodData.brandName,
        foodType: foodData.foodType,
        isVerified: true,
        servingSize: foodData.servingSize,
        servingUnit: foodData.servingUnit,
        categoryId,
        foodVersions: {
          create: {
            version: 1,
            name: foodData.name,
            brandName: foodData.brandName,
            servingSize: foodData.servingSize,
            servingUnit: foodData.servingUnit,
            nutritionalInfo: {
              create: {
                calories: foodData.nutrition.calories,
                protein: foodData.nutrition.protein,
                carbs: foodData.nutrition.carbs,
                fat: foodData.nutrition.fat,
                fiber: foodData.nutrition.fiber || 0,
                sugar: foodData.nutrition.sugar || 0,
                sodium: foodData.nutrition.sodium || 0,
              }
            }
          }
        }
      }
    });
  }

  console.log('Food Seed completed successfully!');
}

seed().catch(console.error).finally(() => process.exit());
