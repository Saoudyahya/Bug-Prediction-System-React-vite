/**
 * API Service for Bug Prediction Backend
 */

import axios from 'axios';
import type { AxiosInstance } from 'axios';
import type {
  PredictionRequest,
  PredictionResponse,
  BatchPredictionRequest,
  BatchPredictionResponse,
  ModelInfo,
  HealthResponse,
  RequiredMetricsResponse,
} from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class BugPredictionAPI {
  private client: AxiosInstance;

  constructor(baseURL: string = API_BASE_URL) {
    this.client = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response) {
          // Server responded with error
          const message = error.response.data?.detail || error.message;
          throw new Error(message);
        } else if (error.request) {
          // Request made but no response
          throw new Error('No response from server. Please check if the API is running.');
        } else {
          throw new Error(error.message);
        }
      }
    );
  }

  /**
   * Check API health status
   */
  async healthCheck(): Promise<HealthResponse> {
    const response = await this.client.get<HealthResponse>('/health');
    return response.data;
  }

  /**
   * Get model information
   */
  async getModelInfo(): Promise<ModelInfo> {
    const response = await this.client.get<ModelInfo>('/model/info');
    return response.data;
  }

  /**
   * Reload the model
   */
  async reloadModel(modelPath?: string): Promise<{ message: string; model_path: string }> {
    const response = await this.client.post('/model/reload', { model_path: modelPath });
    return response.data;
  }

  /**
   * Get required metrics
   */
  async getRequiredMetrics(): Promise<RequiredMetricsResponse> {
    const response = await this.client.get<RequiredMetricsResponse>('/metrics/required');
    return response.data;
  }

  /**
   * Predict bug risk for a single file
   */
  async predictSingle(request: PredictionRequest): Promise<PredictionResponse> {
    const response = await this.client.post<PredictionResponse>('/predict', request);
    return response.data;
  }

  /**
   * Predict bug risk for multiple files
   */
  async predictBatch(request: BatchPredictionRequest): Promise<BatchPredictionResponse> {
    const response = await this.client.post<BatchPredictionResponse>('/predict/batch', request);
    return response.data;
  }

  /**
   * Upload CSV file and get predictions
   */
  async predictFromFile(file: File): Promise<BatchPredictionResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post<BatchPredictionResponse>('/predict/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  /**
   * Upload CSV file and download predictions as CSV
   */
  async predictAndDownload(file: File): Promise<Blob> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post('/predict/file/download', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      responseType: 'blob',
    });
    return response.data;
  }

  /**
   * Analyze source code and predict bug risk
   */
  async predictFromCode(code: string, language: string = 'java', fileName: string = 'Code.java'): Promise<PredictionResponse> {
    const response = await this.client.post<PredictionResponse>('/predict/code', {
      code,
      language,
      file_name: fileName,
    });
    return response.data;
  }

  /**
   * Get example request for single prediction
   */
  async getSingleExample(): Promise<any> {
    const response = await this.client.get('/examples/single');
    return response.data;
  }

  /**
   * Get example request for batch prediction
   */
  async getBatchExample(): Promise<any> {
    const response = await this.client.get('/examples/batch');
    return response.data;
  }
}

// Export singleton instance
export const bugPredictionAPI = new BugPredictionAPI();

// Export class for custom instances
export default BugPredictionAPI;