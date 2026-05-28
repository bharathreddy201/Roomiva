export type Role = 'SUPER_ADMIN' | 'OWNER' | 'WARDEN' | 'STAFF' | 'TENANT';

export type PaymentMethod = 'CASH' | 'UPI' | 'GOOGLE_PAY' | 'PHONEPE' | 'PAYTM' | 'BANK_TRANSFER';
export type PaymentStatus = 'PAID' | 'PENDING' | 'OVERDUE' | 'PARTIAL';
export type ComplaintStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type ComplaintPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'BLOCKED';
export type BedStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE';

export interface User {
  id: string;
  name: string;
  email?: string;
  phone: string;
  role: Role;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Hostel {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone?: string;
  email?: string;
  description?: string;
  amenities: string[];
  images: string[];
  isActive: boolean;
  ownerId: string;
  _count?: { floors: number; complaints: number };
  occupancy?: { totalBeds: number; occupiedBeds: number; vacantBeds: number };
}

export interface Floor {
  id: string;
  name: string;
  number: number;
  hostelId: string;
  rooms?: Room[];
}

export interface Room {
  id: string;
  number: string;
  sharingType: number;
  rentPerBed: number;
  status: RoomStatus;
  amenities: string[];
  floorId: string;
  beds?: Bed[];
  floor?: Floor & { hostel?: { id: string; name: string } };
}

export interface Bed {
  id: string;
  number: string;
  status: BedStatus;
  roomId: string;
  tenant?: Tenant;
  room?: Room;
}

export interface Tenant {
  id: string;
  userId: string;
  bedId?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  photo?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  permanentAddress?: string;
  checkInDate?: string;
  checkOutDate?: string;
  monthlyRent?: number;
  securityDeposit?: number;
  notes?: string;
  isActive: boolean;
  user?: User;
  bed?: Bed;
  payments?: Payment[];
}

export interface Payment {
  id: string;
  tenantId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  referenceNumber?: string;
  screenshot?: string;
  month: string;
  year: number;
  notes?: string;
  paidAt?: string;
  dueDate?: string;
  tenant?: Tenant;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  images: string[];
  hostelId: string;
  raisedById: string;
  assignedToId?: string;
  resolvedAt?: string;
  raisedBy?: User;
  assignedTo?: User;
  hostel?: { id: string; name: string };
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: string;
  data?: string;
  isRead: boolean;
  createdAt: string;
}

export interface OwnerBilling {
  id: string;
  ownerId: string;
  month: string;
  year: number;
  activeTenants: number;
  ratePerTenant: number;
  totalAmount: number;
  status: 'PENDING' | 'PAID' | 'OVERDUE';
  paidAt?: string;
}

export interface DashboardAnalytics {
  totalHostels: number;
  totalRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  vacantBeds: number;
  occupancyRate: number;
  activeTenants: number;
  openComplaints: number;
  monthlyRevenue: number;
  pendingDues: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
