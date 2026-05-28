export const API_BASE_URL = __DEV__
  ? 'http://10.0.2.2:3000/api'
  : 'https://roomiva-api.onrender.com/api';

export const PAYMENT_METHODS = [
  { label: 'Cash', value: 'CASH' },
  { label: 'UPI', value: 'UPI' },
  { label: 'Google Pay', value: 'GOOGLE_PAY' },
  { label: 'PhonePe', value: 'PHONEPE' },
  { label: 'Paytm', value: 'PAYTM' },
  { label: 'Bank Transfer', value: 'BANK_TRANSFER' },
] as const;

export const COMPLAINT_PRIORITIES = [
  { label: 'Low', value: 'LOW', color: '#10b981' },
  { label: 'Medium', value: 'MEDIUM', color: '#f59e0b' },
  { label: 'High', value: 'HIGH', color: '#f97316' },
  { label: 'Urgent', value: 'URGENT', color: '#ef4444' },
] as const;

export const ROOM_SHARING_TYPES = [
  { label: 'Single', value: 1 },
  { label: 'Double', value: 2 },
  { label: 'Triple', value: 3 },
  { label: '4-Sharing', value: 4 },
  { label: '6-Sharing', value: 6 },
  { label: '8-Sharing', value: 8 },
] as const;

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const AMENITIES = [
  'WiFi', 'AC', 'Geyser', 'TV', 'Fridge', 'Washing Machine',
  'Parking', 'CCTV', 'Security', 'Mess', 'Gym', 'Power Backup',
  'Water Purifier', 'Housekeeping', 'Study Room',
] as const;
