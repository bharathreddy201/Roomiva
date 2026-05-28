import api from './api';
import type { Payment, PaginatedResponse } from '../types';

export const paymentService = {
  async list(params?: Record<string, string>): Promise<PaginatedResponse<Payment>> {
    const { data } = await api.get('/payments', { params });
    return data;
  },

  async getById(id: string): Promise<Payment> {
    const { data } = await api.get(`/payments/${id}`);
    return data;
  },

  async create(payment: Record<string, unknown>): Promise<Payment> {
    const { data } = await api.post('/payments', payment);
    return data;
  },

  async update(id: string, updates: Record<string, unknown>): Promise<Payment> {
    const { data } = await api.put(`/payments/${id}`, updates);
    return data;
  },

  async getTenantSummary(tenantId: string): Promise<{
    totalPaid: number;
    totalPending: number;
    totalOverdue: number;
    payments: Payment[];
  }> {
    const { data } = await api.get(`/payments/tenant/${tenantId}/summary`);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/payments/${id}`);
  },
};
