const database = require('../src/config/database');
const authService = require('../src/services/auth/auth.service');

async function testGetMe() {
  await database.connect();
  const prisma = database.getClient();
  const user = await prisma.user.findFirst();
  const fullUser = await authService.getCurrentUser(user.id);
  console.log('getCurrentUser output:', fullUser);
}

testGetMe().catch(console.error).finally(() => process.exit());
