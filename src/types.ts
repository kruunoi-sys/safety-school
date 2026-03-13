export interface School {
  id: number;
  school_name: string;
  province: string;
  type: string;
  latitude: number;
  longitude: number;
  phone: string;
  email: string;
}

export interface Incident {
  id: number;
  school_id: number;
  school_name?: string;
  province?: string;
  category: string;
  subcategory: string;
  description: string;
  incident_date: string;
  status: 'pending' | 'resolved' | 'investigating';
  image_url?: string;
}

export interface News {
  id: number;
  title: string;
  image: string;
  content: string;
  date: string;
}

export interface Document {
  id: number;
  title: string;
  file_url: string;
  date: string;
}

export interface User {
  id: number;
  name: string;
  role: string;
  school_id?: number;
}

export type Role = 'Admin Central' | 'Regional Office' | 'School User';
