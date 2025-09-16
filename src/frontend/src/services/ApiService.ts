import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { appConfig } from '../config';
import { 
  CanonicalPayslip, 
  PayslipMetadata, 
  PayslipRequest, 
  AvailablePayslipsRequest,
  ProcessBlobRequest,
  PayslipQueryResult
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: appConfig.apiBaseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add authentication token
    this.api.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Handle unauthorized access
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  private getAccessToken(): string | null {
    // In a real implementation, this would get the token from MSAL
    // For now, return null (will be implemented with MSAL integration)
    return null;
  }

  // Health check endpoint
  async healthCheck(): Promise<{ status: string; timestamp: string; version: string }> {
    const response = await this.api.get('/health');
    return response.data;
  }

  // Get historical payslip as PDF
  async getHistoricalPayslip(
    employeeId: string, 
    startDate: string, 
    endDate: string, 
    userId: string
  ): Promise<Blob> {
    const response = await this.api.get(
      `/payslip/historical/${employeeId}`,
      {
        params: { startDate, endDate, userId },
        responseType: 'blob',
      }
    );
    return response.data;
  }

  // Get available payslips for an employee
  async getAvailablePayslips(
    employeeId: string, 
    year: number, 
    userId: string
  ): Promise<PayslipMetadata[]> {
    const response = await this.api.get(
      `/payslip/available/${employeeId}`,
      {
        params: { year, userId }
      }
    );
    return response.data;
  }

  // Process payslip from blob storage
  async processPayslipFromBlob(request: ProcessBlobRequest): Promise<CanonicalPayslip> {
    const response = await this.api.post('/payslip/process-blob', request);
    return response.data;
  }

  // Generate standardized payslip from canonical data
  async generateStandardizedPayslip(payslip: CanonicalPayslip): Promise<Blob> {
    const response = await this.api.post('/payslip/generate', payslip, {
      responseType: 'blob',
    });
    return response.data;
  }

  // Natural language query for payslips
  async queryPayslips(query: string, employeeId: string, userId: string): Promise<PayslipQueryResult> {
    const response = await this.api.post('/payslip/query', {
      query,
      employeeId,
      userId
    });
    return response.data;
  }

  // Helper method to download blob as file
  downloadBlob(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  // Format currency values
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }

  // Format dates
  formatDate(dateString: string): string {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(dateString));
  }
}

export const apiService = new ApiService();