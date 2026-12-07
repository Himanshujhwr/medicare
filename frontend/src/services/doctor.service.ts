import api from "./api";

export interface Doctor {
  id: string;
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number | string;
  bio: string | null;
  availableFrom: string;
  availableTo: string;
  slotDuration: number;
  user: {
    name: string;
  };
}

export interface DoctorListResponse {
  success: boolean;
  message: string;
  data: Doctor[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export async function getDoctors(params: {
  search?: string;
  specialization?: string;
  page?: number;
  limit?: number;
}) {
  const response = await api.get<DoctorListResponse>("/doctors", { params });
  return response.data;
}

export async function getDoctorById(id: string) {
  const response = await api.get<{ success: boolean; data: Doctor }>(
    `/doctors/${id}`,
  );
  return response.data;
}
