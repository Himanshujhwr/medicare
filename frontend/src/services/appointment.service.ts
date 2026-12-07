import api from "./api";

export interface AvailableSlot {
  startTime: string;
  endTime: string;
}

export interface SlotResponse {
  success: boolean;
  message: string;
  data: AvailableSlot[];
}

export interface BookAppointmentInput {
  doctorId: string;
  date: string;
  startTime: string;
  reason?: string;
}

export interface BookAppointmentResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    status: string;
  };
}

export const getAvailableSlots = async (
  doctorId: string,
  date: string,
): Promise<SlotResponse> => {
  const response = await api.get<SlotResponse>(
    `/appointments/slots/${doctorId}`,
    { params: { date } },
  );

  return response.data;
};

export const bookAppointment = async (
  data: BookAppointmentInput,
): Promise<BookAppointmentResponse> => {
  const response = await api.post<BookAppointmentResponse>(
    "/appointments",
    data,
  );

  return response.data;
};
