import api from './api';
import type { Tenant, PaginatedResponse } from '../types';

export const tenantService = {
  async list(params?: Record<string, string>): Promise<PaginatedResponse<Tenant>> {
    const { data } = await api.get('/tenants', { params });
    return data;
  },

  async getById(id: string): Promise<Tenant> {
    const { data } = await api.get(`/tenants/${id}`);
    return data;
  },

  async create(tenant: Record<string, unknown>): Promise<Tenant> {
    const { data } = await api.post('/tenants', tenant);
    return data;
  },

  async update(id: string, updates: Record<string, unknown>): Promise<Tenant> {
    const { data } = await api.put(`/tenants/${id}`, updates);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/tenants/${id}`);
  },
};
