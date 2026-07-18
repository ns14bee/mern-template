import { useQuery } from '@tanstack/react-query';
import { api } from '../api/axios';

interface HealthResponse {
  status: string;
  db: string;
}

export function useHealthCheck() {
  return useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const { data } = await api.get<HealthResponse>('/health');
      return data;
    },
  });
}
