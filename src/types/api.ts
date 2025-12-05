/**
 * TypeScript types for Bug Prediction API
 */

export interface MetricsInput {
    LOC?: number;
    LLOC?: number;
    WMC?: number;
    CBO?: number;
    RFC?: number;
    LCOM5?: number;
    DIT?: number;
    NOC?: number;
    McCabe?: number;
    NOS?: number;
    [key: string]: number | undefined; // Allow any additional metrics
}

export interface RiskFactor {
    metric: string;
    value: number;
    importance: number;
}

export interface PredictionResponse {
    file_name: string;
    prediction: number; // 0 = Clean, 1 = Buggy
    bug_probability: number | null;
    clean_probability: number | null;
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    confidence: number | null;
    top_risk_factors?: RiskFactor[];
}

export interface PredictionRequest {
    file_name: string;
    metrics: MetricsInput;
}

export interface FileMetrics {
    file_name: string;
    metrics: MetricsInput;
}

export interface BatchPredictionRequest {
    files: FileMetrics[];
}

export interface BatchPredictionResponse {
    total_files: number;
    high_risk_files: number;
    critical_risk_files: number;
    results: PredictionResponse[];
}

export interface ModelInfo {
    model_path: string;
    model_type: string;
    status: string;
    feature_count: number | null;
    required_metrics: string[] | null;
}

export interface HealthResponse {
    status: string;
    model_loaded: boolean;
    api_version: string;
}

export interface MetricCategory {
    size: string[];
    complexity: string[];
    coupling: string[];
    cohesion: string[];
    inheritance: string[];
}

export interface RequiredMetricsResponse {
    required_metrics: string[];
    count: number;
    categories: MetricCategory;
}

export interface ApiError {
    detail: string;
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export const RISK_COLORS: Record<RiskLevel, string> = {
    LOW: '#52c41a',
    MEDIUM: '#faad14',
    HIGH: '#fa8c16',
    CRITICAL: '#f5222d',
};

export const RISK_THRESHOLDS = {
    LOW: 0.3,
    MEDIUM: 0.6,
    HIGH: 0.8,
    CRITICAL: 1.0,
};