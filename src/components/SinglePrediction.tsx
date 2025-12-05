/**
 * Single File Prediction Component
 */

import React, { useState } from 'react';
import {
  Card,
  Form,
  Input,
  InputNumber,
  Button,
  Row,
  Col,
  Divider,
  Alert,
  Statistic,
  Progress,
  Tag,
  Space,
  Typography,
  Spin,
} from 'antd';
import { BugOutlined, CheckCircleOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useMutation } from '@tanstack/react-query';
import { bugPredictionAPI } from '../services/api';
import type { PredictionRequest, PredictionResponse, MetricsInput, RiskLevel } from '../types/api';
import { RISK_COLORS } from '../types/api';

const { Title, Text } = Typography;

const SinglePrediction: React.FC = () => {
  const [form] = Form.useForm();
  const [result, setResult] = useState<PredictionResponse | null>(null);

  const predictionMutation = useMutation({
    mutationFn: (request: PredictionRequest) => bugPredictionAPI.predictSingle(request),
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleSubmit = (values: any) => {
    const { file_name, ...metricsValues } = values;
    
    // Filter out undefined/null values and convert to numbers
    const metrics: MetricsInput = {};
    Object.keys(metricsValues).forEach(key => {
      if (metricsValues[key] !== undefined && metricsValues[key] !== null) {
        metrics[key] = Number(metricsValues[key]);
      }
    });

    const request: PredictionRequest = {
      file_name: file_name || 'MyClass.java',
      metrics,
    };

    predictionMutation.mutate(request);
  };

  const getRiskColor = (riskLevel: RiskLevel): string => {
    return RISK_COLORS[riskLevel];
  };

  const getRiskProgress = (probability: number | null): number => {
    return probability ? probability * 100 : 0;
  };

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>
        <BugOutlined /> Single File Bug Prediction
      </Title>
      <Text type="secondary">
        Enter software metrics for a single file/class to predict bug risk
      </Text>

      <Row gutter={24} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Input Metrics" bordered={false}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                LOC: 100,
                LLOC: 80,
                WMC: 10,
                CBO: 5,
                RFC: 20,
                LCOM5: 0.3,
                DIT: 2,
                NOC: 0,
                McCabe: 5,
                NOS: 50,
              }}
            >
              <Form.Item
                label="File/Class Name"
                name="file_name"
                rules={[{ required: true, message: 'Please enter file name' }]}
              >
                <Input placeholder="MyClass.java" />
              </Form.Item>

              <Divider>Size Metrics</Divider>
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item label="LOC" name="LOC" tooltip="Lines of Code">
                    <InputNumber min={0} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="LLOC" name="LLOC" tooltip="Logical Lines of Code">
                    <InputNumber min={0} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="NOS" name="NOS" tooltip="Number of Statements">
                    <InputNumber min={0} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Divider>Complexity Metrics</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="WMC" name="WMC" tooltip="Weighted Methods per Class">
                    <InputNumber min={0} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="McCabe" name="McCabe" tooltip="Cyclomatic Complexity">
                    <InputNumber min={1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Divider>Coupling Metrics</Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="CBO" name="CBO" tooltip="Coupling Between Objects">
                    <InputNumber min={0} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="RFC" name="RFC" tooltip="Response for Class">
                    <InputNumber min={0} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Divider>Cohesion & Inheritance</Divider>
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item label="LCOM5" name="LCOM5" tooltip="Lack of Cohesion">
                    <InputNumber min={0} max={1} step={0.1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="DIT" name="DIT" tooltip="Depth of Inheritance Tree">
                    <InputNumber min={0} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="NOC" name="NOC" tooltip="Number of Children">
                    <InputNumber min={0} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  loading={predictionMutation.isPending}
                  icon={<ThunderboltOutlined />}
                >
                  Predict Bug Risk
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="Prediction Results" bordered={false}>
            {predictionMutation.isPending && (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <Spin size="large" tip="Analyzing..." />
              </div>
            )}

            {predictionMutation.isError && (
              <Alert
                message="Prediction Failed"
                description={predictionMutation.error?.message || 'Unknown error'}
                type="error"
                showIcon
              />
            )}

            {result && (
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <Row gutter={16}>
                  <Col span={12}>
                    <Statistic
                      title="Prediction"
                      value={result.prediction === 1 ? 'BUGGY' : 'CLEAN'}
                      prefix={result.prediction === 1 ? <BugOutlined /> : <CheckCircleOutlined />}
                      valueStyle={{ color: result.prediction === 1 ? '#f5222d' : '#52c41a' }}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="Risk Level"
                      value={result.risk_level}
                      valueStyle={{ color: getRiskColor(result.risk_level) }}
                    />
                  </Col>
                </Row>

                <div>
                  <Text strong>Bug Probability</Text>
                  <Progress
                    percent={getRiskProgress(result.bug_probability)}
                    strokeColor={getRiskColor(result.risk_level)}
                    format={(percent) => `${percent?.toFixed(1)}%`}
                  />
                </div>

                <Row gutter={16}>
                  <Col span={12}>
                    <Statistic
                      title="Bug Probability"
                      value={result.bug_probability ? (result.bug_probability * 100).toFixed(1) : '0'}
                      suffix="%"
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="Confidence"
                      value={result.confidence ? (result.confidence * 100).toFixed(1) : '0'}
                      suffix="%"
                    />
                  </Col>
                </Row>

                {result.top_risk_factors && result.top_risk_factors.length > 0 && (
                  <div>
                    <Divider />
                    <Title level={5}>Top Risk Factors</Title>
                    <Space direction="vertical" style={{ width: '100%' }}>
                      {result.top_risk_factors.map((factor, index) => (
                        <Card key={index} size="small">
                          <Row justify="space-between" align="middle">
                            <Col>
                              <Text strong>{factor.metric}</Text>
                              <br />
                              <Text type="secondary">Value: {factor.value.toFixed(2)}</Text>
                            </Col>
                            <Col>
                              <Tag color="blue">
                                Importance: {(factor.importance * 100).toFixed(1)}%
                              </Tag>
                            </Col>
                          </Row>
                        </Card>
                      ))}
                    </Space>
                  </div>
                )}
              </Space>
            )}

            {!result && !predictionMutation.isPending && !predictionMutation.isError && (
              <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
                <BugOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                <div>Enter metrics and click predict to see results</div>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SinglePrediction;
