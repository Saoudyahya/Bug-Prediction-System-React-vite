/**
 * Code Analysis Component - Paste code and get bug predictions
 */

import React, { useState } from 'react';
import {
  Card,
  Input,
  Button,
  Select,
  Space,
  Typography,
  Row,
  Col,
  Statistic,
  Progress,
  Tag,
  Alert,
  Divider,
  Spin,
} from 'antd';
import {
  CodeOutlined,
  BugOutlined,
  CheckCircleOutlined,
  ThunderboltOutlined,
  CopyOutlined,
} from '@ant-design/icons';
import { useMutation } from '@tanstack/react-query';
import { bugPredictionAPI } from '../services/api';
import type { PredictionResponse, RiskLevel } from '../types/api';
import { RISK_COLORS } from '../types/api';

const { TextArea } = Input;
const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const CodeAnalysis: React.FC = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('java');
  const [fileName, setFileName] = useState('MyClass.java');
  const [result, setResult] = useState<PredictionResponse | null>(null);

  const analyzeMutation = useMutation({
    mutationFn: () => bugPredictionAPI.predictFromCode(code, language, fileName),
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleAnalyze = () => {
    if (code.trim()) {
      analyzeMutation.mutate();
    }
  };

  const handleLoadExample = () => {
    const exampleCode = language === 'java' 
      ? `public class UserService {
    private UserRepository userRepository;
    private EmailService emailService;
    private LoggingService loggingService;
    
    public UserService(UserRepository repo, EmailService email, LoggingService logging) {
        this.userRepository = repo;
        this.emailService = email;
        this.loggingService = logging;
    }
    
    public User createUser(String username, String email, String password) {
        if (username == null || username.isEmpty()) {
            throw new IllegalArgumentException("Username cannot be empty");
        }
        
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("Invalid email");
        }
        
        User existingUser = userRepository.findByUsername(username);
        if (existingUser != null) {
            loggingService.log("User already exists: " + username);
            return null;
        }
        
        User newUser = new User();
        newUser.setUsername(username);
        newUser.setEmail(email);
        newUser.setPassword(hashPassword(password));
        newUser.setCreatedAt(new Date());
        
        try {
            userRepository.save(newUser);
            emailService.sendWelcomeEmail(email);
            loggingService.log("User created: " + username);
            return newUser;
        } catch (Exception e) {
            loggingService.error("Failed to create user", e);
            throw new RuntimeException("User creation failed");
        }
    }
    
    private String hashPassword(String password) {
        // Hash implementation
        return password; // Simplified
    }
}`
      : `def process_user_data(user_data):
    if not user_data:
        return None
    
    result = {}
    
    if 'name' in user_data:
        result['name'] = user_data['name'].strip()
    
    if 'email' in user_data:
        if '@' in user_data['email']:
            result['email'] = user_data['email'].lower()
        else:
            raise ValueError("Invalid email")
    
    if 'age' in user_data:
        try:
            age = int(user_data['age'])
            if age > 0 and age < 150:
                result['age'] = age
        except ValueError:
            pass
    
    return result`;
    
    setCode(exampleCode);
    setFileName(language === 'java' ? 'UserService.java' : 'user_processor.py');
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
        <CodeOutlined /> Code Analysis
      </Title>
      <Paragraph type="secondary">
        Paste your source code and get instant bug risk predictions powered by AI
      </Paragraph>

      <Row gutter={24}>
        <Col xs={24} lg={14}>
          <Card
            title="Source Code"
            extra={
              <Space>
                <Select
                  value={language}
                  onChange={setLanguage}
                  style={{ width: 120 }}
                >
                  <Option value="java">Java</Option>
                  <Option value="python">Python</Option>
                  <Option value="javascript">JavaScript</Option>
                  <Option value="cpp">C++</Option>
                </Select>
                <Button
                  icon={<CopyOutlined />}
                  onClick={handleLoadExample}
                >
                  Load Example
                </Button>
              </Space>
            }
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Input
                placeholder="File name (e.g., MyClass.java)"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                prefix={<CodeOutlined />}
              />
              
              <TextArea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste your source code here..."
                rows={20}
                style={{ fontFamily: 'monospace', fontSize: 13 }}
              />

              <Alert
                message="How it works"
                description="Our AI analyzes your code structure, complexity, coupling, and other metrics to predict potential bug risks."
                type="info"
                showIcon
              />

              <Button
                type="primary"
                size="large"
                block
                icon={<ThunderboltOutlined />}
                onClick={handleAnalyze}
                loading={analyzeMutation.isPending}
                disabled={!code.trim()}
              >
                Analyze Code & Predict Bugs
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card title="Analysis Results">
            {analyzeMutation.isPending && (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <Spin size="large" tip="Analyzing code..." />
              </div>
            )}

            {analyzeMutation.isError && (
              <Alert
                message="Analysis Failed"
                description={analyzeMutation.error?.message || 'Unknown error'}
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
                      valueStyle={{ 
                        color: result.prediction === 1 ? '#f5222d' : '#52c41a',
                        fontSize: 20
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="Risk Level"
                      value={result.risk_level}
                      valueStyle={{ 
                        color: getRiskColor(result.risk_level),
                        fontSize: 20
                      }}
                    />
                  </Col>
                </Row>

                <div>
                  <Text strong>Bug Probability</Text>
                  <Progress
                    percent={getRiskProgress(result.bug_probability)}
                    strokeColor={getRiskColor(result.risk_level)}
                    format={(percent) => `${percent?.toFixed(1)}%`}
                    strokeWidth={12}
                  />
                </div>

                <Row gutter={16}>
                  <Col span={12}>
                    <Card size="small">
                      <Statistic
                        title="Bug Risk"
                        value={result.bug_probability ? (result.bug_probability * 100).toFixed(1) : '0'}
                        suffix="%"
                        valueStyle={{ color: getRiskColor(result.risk_level) }}
                      />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card size="small">
                      <Statistic
                        title="Confidence"
                        value={result.confidence ? (result.confidence * 100).toFixed(1) : '0'}
                        suffix="%"
                      />
                    </Card>
                  </Col>
                </Row>

                {result.top_risk_factors && result.top_risk_factors.length > 0 && (
                  <>
                    <Divider />
                    <div>
                      <Title level={5}>🎯 Top Risk Factors</Title>
                      <Space direction="vertical" style={{ width: '100%' }}>
                        {result.top_risk_factors.map((factor, index) => (
                          <Card key={index} size="small" style={{ background: '#fafafa' }}>
                            <Row justify="space-between" align="middle">
                              <Col>
                                <Text strong>{factor.metric}</Text>
                                <br />
                                <Text type="secondary">Value: {factor.value.toFixed(2)}</Text>
                              </Col>
                              <Col>
                                <Tag color="blue" style={{ fontSize: 12 }}>
                                  {(factor.importance * 100).toFixed(1)}% importance
                                </Tag>
                              </Col>
                            </Row>
                          </Card>
                        ))}
                      </Space>
                    </div>
                  </>
                )}

                <Alert
                  message={result.prediction === 1 ? "⚠️ High bug risk detected" : "✅ Low bug risk"}
                  description={
                    result.prediction === 1
                      ? "This code shows characteristics associated with bugs. Consider refactoring to reduce complexity and improve code quality."
                      : "This code appears to be well-structured. Keep up the good coding practices!"
                  }
                  type={result.prediction === 1 ? "warning" : "success"}
                  showIcon
                />
              </Space>
            )}

            {!result && !analyzeMutation.isPending && !analyzeMutation.isError && (
              <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
                <CodeOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                <div>Paste your code and click analyze</div>
                <div style={{ marginTop: 8, fontSize: 12 }}>
                  Supports Java, Python, JavaScript, and C++
                </div>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CodeAnalysis;
