export type UserRole = 'client' | 'provider';

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export interface UserProfile {
  uid: string;
  name: string;
  phone: string;
  role: UserRole;
  serviceType?: string; // For providers
  isOnline?: boolean; // For providers
  location?: UserLocation;
  rating?: number;
  ratingCount?: number;
  createdAt: string;
}

export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';

export interface ServiceRequest {
  id: string;
  clientId: string;
  providerId?: string;
  serviceType: string;
  status: RequestStatus;
  location: UserLocation;
  price?: number;
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
}

export interface ChatMessage {
  id: string;
  requestId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export const SERVICE_TYPES = [
  { id: 'eletricista', name: 'Eletricista', icon: 'Zap' },
  { id: 'canalizador', name: 'Canalizador', icon: 'Droplets' },
  { id: 'mototaxi', name: 'Mototáxi', icon: 'Bike' },
  { id: 'tecnico', name: 'Técnico', icon: 'Wrench' },
  { id: 'pintor', name: 'Pintor', icon: 'Paintbrush' },
];
