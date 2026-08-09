import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface QualityAudit {
  id: number;
  bookingId: number;
  cleanliness: number;
  timeliness: number;
  professionalism: number;
  completeness: number;
  overallRating: number;
  averageScore: number;
  verdict: 'EXCELLENT' | 'GOOD' | 'ACCEPTABLE' | 'NEEDS_IMPROVEMENT';
  review: string | null;
  photos: string[];
  issueReported: boolean;
  issueType: string | null;
  issueDescription: string | null;
  issuePhotos: string[];
  createdAt: string;
  booking: {
    id: number;
    consumer: {
      name: string;
    };
    service: {
      title: string;
    };
  };
}

export interface AuditStats {
  averageScore: number;
  averageRating: number;
  averageCleanliness: number;
  averageTimeliness: number;
  averageProfessionalism: number;
  averageCompleteness: number;
  verdictCounts: {
    EXCELLENT?: number;
    GOOD?: number;
    ACCEPTABLE?: number;
    NEEDS_IMPROVEMENT?: number;
  };
}

export interface AuditsResponse {
  audits: QualityAudit[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats: AuditStats;
}

class ProviderAuditService {
  /**
   * Get provider's audits
   */
  async getMyAudits(page: number = 1, limit: number = 10, verdict?: string): Promise<AuditsResponse> {
    const params: any = { page, limit };
    if (verdict && verdict !== 'all') {
      params.verdict = verdict;
    }

    const response = await api.get('/audits/my-audits', { params });
    return response.data.data;
  }
}

export const providerAuditService = new ProviderAuditService();
