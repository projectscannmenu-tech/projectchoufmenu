import { dashboardRepository } from './dashboard.repository.js';

export const dashboardService = {
  getOverview() {
    return dashboardRepository.getOverview();
  },

  getStatistics(filters) {
    return dashboardRepository.getStatistics(filters);
  },
};
