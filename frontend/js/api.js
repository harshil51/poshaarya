/**
 * Poshaarya API Client
 * Used across dashboard pages to interact with the backend API.
 */

const API_PREFIX = '/api/v1';

const api = {
  /**
   * Helper for fetch requests with standard error handling
   */
  async request(endpoint, options = {}, _retried = false) {
    try {
      const response = await fetch(`${API_PREFIX}${endpoint}`, {
        credentials: 'same-origin',
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        }
      });

      // Access token likely expired: attempt a one-time silent refresh using the
      // httpOnly refresh cookie, then retry the original request once.
      if (response.status === 401 && !_retried && endpoint !== '/auth/refresh-token') {
        const refreshed = await this._refreshSession();
        if (refreshed) {
          return this.request(endpoint, options, true);
        }
        window.location.href = '/login';
        throw new Error('Session expired. Please sign in again.');
      }

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = '/login';
        }
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error(`API Error on ${endpoint}:`, error);
      throw error;
    }
  },

  /**
   * Silently refresh the session using the httpOnly refresh cookie.
   * Returns true when a fresh access token was issued.
   */
  async _refreshSession() {
    try {
      const res = await fetch(`${API_PREFIX}/auth/refresh-token`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
      });
      return res.ok;
    } catch (_e) {
      return false;
    }
  },

  // ─── Auth ────────────────────────────────────────────────
  async getMe() {
    return this.request('/auth/me');
  },

  // ─── Profile & User ──────────────────────────────────────
  async getProfile() {
    return this.request('/profile');
  },

  async updateProfile(profileData) {
    return this.request('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(profileData)
    });
  },

  async getFitnessProfile() {
    return this.request('/fitness-profile');
  },

  async upsertFitnessProfile(fitnessData) {
    return this.request('/fitness-profile', {
      method: 'PUT',
      body: JSON.stringify(fitnessData)
    });
  },

  async getHealthProfile() {
    return this.request('/health-profile');
  },

  async upsertHealthProfile(healthData) {
    return this.request('/health-profile', {
      method: 'PUT',
      body: JSON.stringify(healthData)
    });
  },
  
  // ─── Daily Calories & Macros ─────────────────────────────
  async getDailySummary(date) {
    const dateStr = date ? `?date=${date}` : '';
    return this.request(`/daily-calories/daily${dateStr}`);
  },

  // ─── Meals ───────────────────────────────────────────────
  async getMeals(date) {
    const dateStr = date ? `?date=${date}` : '';
    return this.request(`/meals${dateStr}`);
  },

  async logMeal(mealData) {
    return this.request('/meals', {
      method: 'POST',
      body: JSON.stringify(mealData)
    });
  },

  async deleteMeal(mealId) {
    return this.request(`/meals/${mealId}`, {
      method: 'DELETE'
    });
  },

  async removeMealItem(mealId, itemId) {
    return this.request(`/meals/${mealId}/items/${itemId}`, {
      method: 'DELETE'
    });
  },

  // ─── Foods ───────────────────────────────────────────────
  async searchFoods(query = '', categoryId = '') {
    const q = [];
    if (query) q.push(`query=${encodeURIComponent(query)}`);
    if (categoryId) q.push(`categoryId=${encodeURIComponent(categoryId)}`);
    q.push('limit=50');
    return this.request(`/food/search?${q.join('&')}`);
  },

  async getRecentFoods() {
    return this.request('/food/recent');
  },

  async getFoodById(id) {
    return this.request(`/food/${id}`);
  },

  async getFoodCategories() {
    return this.request('/food/categories');
  },

  async createFood(foodData) {
    return this.request('/food', {
      method: 'POST',
      body: JSON.stringify(foodData)
    });
  },

  // ─── Exercises ───────────────────────────────────────────
  async getExercises(date) {
    const dateStr = date ? `?date=${date}` : '';
    return this.request(`/exercises/logs${dateStr}`);
  },

  // ─── Analytics & Range Queries ────────────────────────────
  async getCalorieRange(startDate, endDate) {
    const q = [];
    if (startDate) q.push(`startDate=${encodeURIComponent(startDate)}`);
    if (endDate) q.push(`endDate=${encodeURIComponent(endDate)}`);
    q.push('limit=100');
    return this.request(`/daily-calories/range?${q.join('&')}`);
  },

  async getMealsRange(startDate, endDate) {
    const q = [];
    if (startDate) q.push(`startDate=${encodeURIComponent(startDate)}`);
    if (endDate) q.push(`endDate=${encodeURIComponent(endDate)}`);
    q.push('limit=100');
    return this.request(`/meals?${q.join('&')}`);
  },

  async getExerciseLogsRange(startDate, endDate) {
    const q = [];
    if (startDate) q.push(`startDate=${encodeURIComponent(startDate)}`);
    if (endDate) q.push(`endDate=${encodeURIComponent(endDate)}`);
    q.push('limit=100');
    return this.request(`/exercises/logs?${q.join('&')}`);
  },

  async getWeightHistory(startDate, endDate) {
    const q = [];
    if (startDate) q.push(`startDate=${encodeURIComponent(startDate)}`);
    if (endDate) q.push(`endDate=${encodeURIComponent(endDate)}`);
    q.push('limit=100');
    return this.request(`/weight/history?${q.join('&')}`);
  },

  async getWaterLogsRange(startDate, endDate) {
    const q = [];
    if (startDate) q.push(`startDate=${encodeURIComponent(startDate)}`);
    if (endDate) q.push(`endDate=${encodeURIComponent(endDate)}`);
    q.push('limit=100');
    return this.request(`/water?${q.join('&')}`);
  },

  async getActiveGoals() {
    return this.request('/goals/active');
  }
};
