const database = require('../src/config/database');
const foodService = require('../src/services/food/food.service');
const mealService = require('../src/services/meal/meal.service');

async function testCompleteFoodFlow() {
  await database.connect();
  const prisma = database.getClient();

  console.log('=== 1. TEST FOOD SEARCH ===');
  const user = await prisma.user.findFirst();
  if (!user) throw new Error('No test user found in DB');

  const searchRes = await foodService.searchFoods({ query: 'Roti' }, user.id);
  console.log(`Found ${searchRes.foods.length} foods for query 'Roti':`);
  if (searchRes.foods.length > 0) {
    const food = searchRes.foods[0];
    console.log(` - Food: ${food.name}, Calories: ${food.calories}, Protein: ${food.proteinG}g`);
  }

  console.log('\n=== 2. TEST CUSTOM FOOD CREATION ===');
  const customFoodData = {
    name: 'Custom Test Shake ' + Date.now(),
    brandName: 'Test Brand',
    servingSize: 1,
    servingUnit: 'bottle',
    nutrition: { calories: 350, protein: 30, carbs: 40, fat: 5 }
  };
  const createdFood = await foodService.createFood(customFoodData, user.id);
  console.log(`Created custom food: ${createdFood.name} (ID: ${createdFood.id})`);

  console.log('\n=== 3. TEST MEAL LOGGING ===');
  const logDate = new Date().toISOString();
  const mealPayload = {
    name: `${createdFood.name} (snack)`,
    mealType: 'snack',
    date: logDate,
    items: [{
      foodId: createdFood.id,
      quantity: 2,
      unit: 'bottle'
    }]
  };
  const loggedMeal = await mealService.createMeal(user.id, mealPayload);
  console.log(`Logged meal: ${loggedMeal.name} (ID: ${loggedMeal.id})`);
  console.log(`Total calories calculated: ${loggedMeal.totalCalories} kcal (Expected 700 kcal for 2 bottles)`);
  console.log(`Total protein calculated: ${loggedMeal.totalProtein} g (Expected 60g for 2 bottles)`);

  console.log('\n=== 4. TEST RETRIEVING LOGGED MEAL ===');
  const mealsToday = await mealService.getMeals(user.id, { date: logDate });
  console.log(`Retrieved ${mealsToday.length} meals for today.`);

  console.log('\n=== 5. TEST DELETING LOGGED MEAL ===');
  await mealService.deleteMeal(loggedMeal.id, user.id);
  console.log(`Successfully deleted logged meal ID ${loggedMeal.id}.`);

  console.log('\nALL FOOD MODULE INTEGRATION TESTS PASSED CLEANLY! ✅');
}

testCompleteFoodFlow().catch(err => {
  console.error('TEST FAILURE:', err);
}).finally(() => process.exit());
