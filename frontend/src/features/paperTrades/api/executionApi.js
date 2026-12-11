import api from "../../../services/api";

export async function executeTrade(id, publicKey) {
  const { data } = await api.post(`/execute/${id}`, { publicKey });

  return data;
}
