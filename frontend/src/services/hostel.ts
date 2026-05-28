import api from './api';
import type { Hostel, Floor, Room, Bed, PaginatedResponse } from '../types';

export const hostelService = {
  async list(params?: Record<string, string>): Promise<PaginatedResponse<Hostel>> {
    const { data } = await api.get('/hostels', { params });
    return data;
  },

  async getById(id: string): Promise<Hostel> {
    const { data } = await api.get(`/hostels/${id}`);
    return data;
  },

  async create(hostel: Partial<Hostel>): Promise<Hostel> {
    const { data } = await api.post('/hostels', hostel);
    return data;
  },

  async update(id: string, updates: Partial<Hostel>): Promise<Hostel> {
    const { data } = await api.put(`/hostels/${id}`, updates);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/hostels/${id}`);
  },
};

export const floorService = {
  async listByHostel(hostelId: string): Promise<Floor[]> {
    const { data } = await api.get(`/floors/hostel/${hostelId}`);
    return data;
  },

  async create(floor: { name: string; number: number; hostelId: string }): Promise<Floor> {
    const { data } = await api.post('/floors', floor);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/floors/${id}`);
  },
};

export const roomService = {
  async listByFloor(floorId: string, params?: Record<string, string>): Promise<PaginatedResponse<Room>> {
    const { data } = await api.get(`/rooms/floor/${floorId}`, { params });
    return data;
  },

  async getById(id: string): Promise<Room> {
    const { data } = await api.get(`/rooms/${id}`);
    return data;
  },

  async create(room: Partial<Room>): Promise<Room> {
    const { data } = await api.post('/rooms', room);
    return data;
  },

  async update(id: string, updates: Partial<Room>): Promise<Room> {
    const { data } = await api.put(`/rooms/${id}`, updates);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/rooms/${id}`);
  },
};

export const bedService = {
  async listByRoom(roomId: string): Promise<Bed[]> {
    const { data } = await api.get(`/beds/room/${roomId}`);
    return data;
  },

  async getById(id: string): Promise<Bed> {
    const { data } = await api.get(`/beds/${id}`);
    return data;
  },

  async create(bed: { number: string; roomId: string }): Promise<Bed> {
    const { data } = await api.post('/beds', bed);
    return data;
  },

  async allocate(bedId: string, tenantId: string): Promise<void> {
    await api.post(`/beds/${bedId}/allocate`, { tenantId });
  },

  async vacate(bedId: string): Promise<void> {
    await api.post(`/beds/${bedId}/vacate`);
  },

  async transfer(bedId: string, newBedId: string): Promise<void> {
    await api.post(`/beds/${bedId}/transfer`, { newBedId });
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/beds/${id}`);
  },
};
