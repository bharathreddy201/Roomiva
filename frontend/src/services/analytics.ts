import api from './api';
import type { DashboardAnalytics } from '../types';

export const analyticsService = {
  async getDashboard(): Promise<DashboardAnalytics> {
    const { data } = await api.get('/analytics/dashboard');
    return data;
  },

  async getOccupancy(): Promise<Array<{
    hostelId: string;
    hostelName: string;
    totalBeds: number;
    occupiedBeds: number;
    vacantBeds: number;
    rate: number;
  }>> {
    const { data } = await api.get('/analytics/occupancy');
    return data;
  },

  async getRevenue(year?: number): Promise<{ year: number; monthlyRevenue: Record<string, number> }> {
    const { data } = await api.get('/analytics/revenue', { params: { year } });
    return data;
  },

  async getComplaintStats(): Promise<{
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    closed: number;
  }> {
    const { data } = await api.get('/analytics/complaints');
    return data;
  },
};
