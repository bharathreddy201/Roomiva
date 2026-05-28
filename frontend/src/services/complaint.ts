import api from './api';
import type { Complaint, PaginatedResponse } from '../types';

export const complaintService = {
  async list(params?: Record<string, string>): Promise<PaginatedResponse<Complaint>> {
    const { data } = await api.get('/complaints', { params });
    return data;
  },

  async getById(id: string): Promise<Complaint> {
    const { data } = await api.get(`/complaints/${id}`);
    return data;
  },

  async create(complaint: Record<string, unknown>): Promise<Complaint> {
    const { data } = await api.post('/complaints', complaint);
    return data;
  },

  async update(id: string, updates: Record<string, unknown>): Promise<Complaint> {
    const { data } = await api.put(`/complaints/${id}`, updates);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/complaints/${id}`);
  },
};
