const database = require('../../config/database');
const helpers = require('../../utils/helpers');

class FitnessProfileService {
  async get(userId) {
    const prisma = database.getClient();
    return prisma.fitnessProfile.findUnique({ where: { userId } });
  }

  async upsert(userId, data) {
    const prisma = database.getClient();

    const payload = { userId };
    if (data.currentHeightCm !== undefined) payload.currentHeightCm = data.currentHeightCm;
    if (data.currentWeightKg !== undefined) payload.currentWeightKg = data.currentWeightKg;
    if (data.targetWeightKg !== undefined) payload.targetWeightKg = data.targetWeightKg;
    if (data.activityLevel !== undefined) payload.activityLevel = data.activityLevel;
    if (data.fitnessGoals !== undefined) payload.fitnessGoals = data.fitnessGoals;
    
    // Fetch user profile for age and gender
    const profile = await prisma.profile.findUnique({ where: { userId } });
    
    // Calculate values if possible
    let height = payload.currentHeightCm || (data.currentHeightCm === undefined ? undefined : null);
    let weight = payload.currentWeightKg || (data.currentWeightKg === undefined ? undefined : null);
    let activity = payload.activityLevel || (data.activityLevel === undefined ? undefined : null);
    
    // If not in payload, fetch existing
    if (height === undefined || weight === undefined || activity === undefined) {
      const existing = await this.get(userId);
      if (existing) {
        if (height === undefined) height = existing.currentHeightCm;
        if (weight === undefined) weight = existing.currentWeightKg;
        if (activity === undefined) activity = existing.activityLevel;
      }
    }

    if (height && weight) {
      payload.bmi = helpers.calculateBMI(Number(weight), Number(height));
      payload.bmiCategory = helpers.getBMICategory(payload.bmi);
      
      if (profile && profile.dateOfBirth && profile.gender) {
        const age = helpers.calculateAge(profile.dateOfBirth);
        payload.bmr = helpers.calculateBMR(profile.gender.toLowerCase(), Number(weight), Number(height), age);
        
        if (activity) {
          payload.tdee = helpers.calculateTDEE(payload.bmr, activity);
        }
      }
    }

    if (data.bmr !== undefined && payload.bmr === undefined) payload.bmr = data.bmr;
    if (data.tdee !== undefined && payload.tdee === undefined) payload.tdee = data.tdee;

    const fitnessProfile = await prisma.fitnessProfile.upsert({
      where: { userId },
      create: payload,
      update: payload,
    });
    
    // Update DailyCalorie goal if tdee is calculated
    if (payload.tdee) {
       let goalType = 'maintain_weight';
       if (payload.fitnessGoals && Array.isArray(payload.fitnessGoals) && payload.fitnessGoals.length > 0) {
           goalType = payload.fitnessGoals[0];
       }
       const goalCalories = helpers.calculateCalorieGoal(payload.tdee, goalType);
       const today = new Date();
       today.setHours(0, 0, 0, 0);
       
       await prisma.dailyCalorie.upsert({
         where: { userId_date: { userId, date: today } },
         create: { userId, date: today, goalCalories },
         update: { goalCalories }
       });
    }

    return fitnessProfile;
  }
}

module.exports = new FitnessProfileService();
