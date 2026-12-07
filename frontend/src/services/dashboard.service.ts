import api from "./api";

export const getPatientDashboard = async () => {
  const response = await api.get("/dashboard/patient");
  return response.data;
};
