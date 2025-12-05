/**
 * Dashboard Component
 */

import React from 'react';
import { Card, Row, Col, Typography, Tag, Divider, Alert, Space } from 'antd';
import {
  BugOutlined,
  CheckCircleOutlined,
  ApiOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { bugPredictionAPI } from '../services/api';

const { Title, Text, Paragraph } = Typography;

const Dashboard: React.FC = () => {
  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: () => bugPredictionAPI.healthCheck(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const modelInfoQuery = useQuery({
    queryKey: ['modelInfo'],
    queryFn: () => bugPredictionAPI.getModelInfo(),
    enabled: healthQuery.data?.model_loaded === true,
  });

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>
        <ApiOutlined /> Bug Prediction System Dashboard
      </Title>
      <Paragraph type="secondary">
        AI-powered software bug prediction using machine learning
      </Paragraph>

      {/* System Status */}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12} lg={8}>
          <Card>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Text type="secondary">API Status</Text>
              <div>
                {healthQuery.isLoading ? (
                  <Tag>Loading...</Tag>
                ) : healthQuery.isError ? (
                  <Tag color="error">Offline</Tag>
                ) : (
                  <Tag color="success" icon={<CheckCircleOutlined />}>
                    {healthQuery.data?.status.toUpperCase()}
                  </Tag>
                )}
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Version: {healthQuery.data?.api_version || 'N/A'}
              </Text>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={12} lg={8}>
          <Card>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Text type="secondary">Model Status</Text>
              <div>
                {healthQuery.data?.model_loaded ? (
                  <Tag color="success" icon={<CheckCircleOutlined />}>
                    LOADED
                  </Tag>
                ) : (
                  <Tag color="warning">NOT LOADED</Tag>
                )}
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Type: {modelInfoQuery.data?.model_type || 'N/A'}
              </Text>
            </Space>
          </Card>
        </Col>

        <Col xs={24} md={12} lg={8}>
          <Card>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Text type="secondary">Features</Text>
              <div>
                <Tag color="blue">{modelInfoQuery.data?.feature_count || 0} Metrics</Tag>
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Ready for predictions
              </Text>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* System Alert */}
      {healthQuery.isError && (
        <Alert
          message="Cannot Connect to API"
          description="Make sure the FastAPI server is running on http://localhost:8000"
          type="error"
          showIcon
          style={{ marginTop: 16 }}
        />
      )}

      {healthQuery.data && !healthQuery.data.model_loaded && (
        <Alert
          message="Model Not Loaded"
          description="The prediction model is not loaded. Please check the server logs."
          type="warning"
          showIcon
          style={{ marginTop: 16 }}
        />
      )}

      {/* Features Section */}
      <Divider />
      <Title level={3}>Features</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card
            title={
              <span>
                <BugOutlined /> Single File Prediction
              </span>
            }
            hoverable
          >
            <Paragraph>
              Predict bug risk for individual files by entering software metrics manually.
              Get detailed analysis including risk factors and confidence scores.
            </Paragraph>
            <ul>
              <li>Real-time predictions</li>
              <li>Detailed risk analysis</li>
              <li>Top risk factors identification</li>
              <li>Confidence metrics</li>
            </ul>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title={
              <span>
                <FileTextOutlined /> Batch Prediction
              </span>
            }
            hoverable
          >
            <Paragraph>
              Upload CSV files containing multiple software components and get predictions
              for all of them at once. Download results as CSV.
            </Paragraph>
            <ul>
              <li>Bulk file processing</li>
              <li>CSV import/export</li>
              <li>Risk distribution analysis</li>
              <li>Sortable results table</li>
            </ul>
          </Card>
        </Col>
      </Row>

      {/* Metrics Info */}
      <Divider />
      <Title level={3}>Supported Metrics</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={8}>
          <Card title="Size Metrics" size="small">
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>LOC - Lines of Code</li>
              <li>LLOC - Logical Lines of Code</li>
              <li>NOS - Number of Statements</li>
            </ul>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card title="Complexity Metrics" size="small">
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>WMC - Weighted Methods per Class</li>
              <li>McCabe - Cyclomatic Complexity</li>
            </ul>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card title="Coupling Metrics" size="small">
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>CBO - Coupling Between Objects</li>
              <li>RFC - Response for Class</li>
            </ul>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card title="Cohesion Metrics" size="small">
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>LCOM5 - Lack of Cohesion</li>
            </ul>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8}>
          <Card title="Inheritance Metrics" size="small">
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>DIT - Depth of Inheritance Tree</li>
              <li>NOC - Number of Children</li>
            </ul>
          </Card>
        </Col>
      </Row>

      {/* Risk Levels */}
      <Divider />
      <Title level={3}>Risk Levels</Title>
      <Space size="large" wrap>
        <Card size="small">
          <Tag color="green">LOW</Tag>
          <Text>Bug probability {'<'} 30%</Text>
        </Card>
        <Card size="small">
          <Tag color="orange">MEDIUM</Tag>
          <Text>Bug probability 30-60%</Text>
        </Card>
        <Card size="small">
          <Tag color="volcano">HIGH</Tag>
          <Text>Bug probability 60-80%</Text>
        </Card>
        <Card size="small">
          <Tag color="red">CRITICAL</Tag>
          <Text>Bug probability {'>'} 80%</Text>
        </Card>
      </Space>
    </div>
  );
};

export default Dashboard;
