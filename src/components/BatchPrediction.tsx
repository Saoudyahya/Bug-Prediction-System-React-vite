/**
 * Batch Prediction Component with File Upload
 */

import React, { useState } from 'react';
import {
  Card,
  Upload,
  Button,
  Table,
  Tag,
  Alert,
  Space,
  Typography,
  Row,
  Col,
  Statistic,
  Progress,
  message,
} from 'antd';
import {
  UploadOutlined,
  DownloadOutlined,
  FileTextOutlined,
  BugOutlined,
} from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { useMutation } from '@tanstack/react-query';
import { bugPredictionAPI } from '../services/api';
import type { BatchPredictionResponse, PredictionResponse } from '../types/api';
import { RISK_COLORS } from '../types/api';

const { Title, Text } = Typography;
const { Dragger } = Upload;

const BatchPrediction: React.FC = () => {
  const [results, setResults] = useState<BatchPredictionResponse | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const predictionMutation = useMutation({
    mutationFn: (file: File) => bugPredictionAPI.predictFromFile(file),
    onSuccess: (data) => {
      setResults(data);
      message.success('Predictions completed successfully!');
    },
    onError: (error: Error) => {
      message.error(error.message);
    },
  });

  const downloadMutation = useMutation({
    mutationFn: (file: File) => bugPredictionAPI.predictAndDownload(file),
    onSuccess: (blob) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'bug_predictions.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      message.success('Predictions downloaded successfully!');
    },
    onError: (error: Error) => {
      message.error(error.message);
    },
  });

  const uploadProps: UploadProps = {
    accept: '.csv',
    maxCount: 1,
    beforeUpload: (file) => {
      const isCSV = file.type === 'text/csv' || file.name.endsWith('.csv');
      if (!isCSV) {
        message.error('You can only upload CSV files!');
        return false;
      }
      setUploadedFile(file);
      return false; // Prevent automatic upload
    },
    onRemove: () => {
      setUploadedFile(null);
      setResults(null);
    },
  };

  const handlePredict = () => {
    if (uploadedFile) {
      predictionMutation.mutate(uploadedFile);
    }
  };

  const handleDownload = () => {
    if (uploadedFile) {
      downloadMutation.mutate(uploadedFile);
    }
  };

  const columns = [
    {
      title: 'File Name',
      dataIndex: 'file_name',
      key: 'file_name',
      ellipsis: true,
      width: 200,
    },
    {
      title: 'Path',
      dataIndex: 'path',
      key: 'path',
      ellipsis: true,
      width: 250,
    },
    {
      title: 'Prediction',
      dataIndex: 'prediction',
      key: 'prediction',
      width: 120,
      render: (prediction: number) => (
        <Tag color={prediction === 1 ? 'red' : 'green'}>
          {prediction === 1 ? 'BUGGY' : 'CLEAN'}
        </Tag>
      ),
    },
    {
      title: 'Bug Probability',
      dataIndex: 'bug_probability',
      key: 'bug_probability',
      width: 180,
      render: (probability: number | null) => {
        if (probability === null) return '-';
        const percent = (probability * 100).toFixed(1);
        return (
          <div style={{ minWidth: 120 }}>
            <Progress
              percent={Number(percent)}
              size="small"
              format={() => `${percent}%`}
              strokeColor={
                probability > 0.8
                  ? RISK_COLORS.CRITICAL
                  : probability > 0.6
                  ? RISK_COLORS.HIGH
                  : probability > 0.4
                  ? RISK_COLORS.MEDIUM
                  : RISK_COLORS.LOW
              }
            />
          </div>
        );
      },
    },
    {
      title: 'Risk Level',
      dataIndex: 'risk_level',
      key: 'risk_level',
      width: 120,
      render: (risk_level: string) => (
        <Tag color={RISK_COLORS[risk_level as keyof typeof RISK_COLORS]}>
          {risk_level}
        </Tag>
      ),
    },
    {
      title: 'Confidence',
      dataIndex: 'confidence',
      key: 'confidence',
      width: 100,
      render: (confidence: number | null) => {
        if (confidence === null) return '-';
        return `${(confidence * 100).toFixed(1)}%`;
      },
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>
        <FileTextOutlined /> Batch Bug Prediction
      </Title>
      <Text type="secondary">
        Upload a CSV file with software metrics to predict bug risk for multiple files
      </Text>

      <Row gutter={24} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="Upload CSV File">
            <Dragger {...uploadProps}>
              <p className="ant-upload-drag-icon">
                <UploadOutlined style={{ fontSize: 48, color: '#1890ff' }} />
              </p>
              <p className="ant-upload-text">Click or drag CSV file to this area to upload</p>
              <p className="ant-upload-hint">
                Support for a single CSV file. The file should contain software metrics columns.
              </p>
            </Dragger>

            {uploadedFile && (
              <Space style={{ marginTop: 16, width: '100%' }} direction="vertical">
                <Alert
                  message={`File ready: ${uploadedFile.name}`}
                  type="success"
                  showIcon
                />
                <Space>
                  <Button
                    type="primary"
                    icon={<BugOutlined />}
                    onClick={handlePredict}
                    loading={predictionMutation.isPending}
                    size="large"
                  >
                    Predict All Files
                  </Button>
                  <Button
                    icon={<DownloadOutlined />}
                    onClick={handleDownload}
                    loading={downloadMutation.isPending}
                    size="large"
                  >
                    Predict & Download CSV
                  </Button>
                </Space>
              </Space>
            )}

            {predictionMutation.isError && (
              <Alert
                message="Prediction Failed"
                description={predictionMutation.error?.message}
                type="error"
                showIcon
                style={{ marginTop: 16 }}
              />
            )}
          </Card>
        </Col>
      </Row>

      {results && (
        <>
          <Row gutter={16} style={{ marginTop: 24 }}>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Total Files"
                  value={results.total_files}
                  prefix={<FileTextOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="High Risk"
                  value={results.high_risk_files}
                  valueStyle={{ color: RISK_COLORS.HIGH }}
                  prefix={<BugOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Critical Risk"
                  value={results.critical_risk_files}
                  valueStyle={{ color: RISK_COLORS.CRITICAL }}
                  prefix={<BugOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Clean Files"
                  value={results.total_files - results.high_risk_files}
                  valueStyle={{ color: RISK_COLORS.LOW }}
                />
              </Card>
            </Col>
          </Row>

          <Card title="Prediction Results" style={{ marginTop: 24 }}>
            <Table
              dataSource={results.results}
              columns={columns}
              rowKey="file_name"
              scroll={{ x: 1000 }}
              pagination={{
                pageSize: 20,
                showSizeChanger: true,
                showTotal: (total) => `Total ${total} files`,
              }}
            />
          </Card>
        </>
      )}
    </div>
  );
};

export default BatchPrediction;
