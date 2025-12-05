/**
 * Main App Component
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout, Menu, Typography, theme } from 'antd';
import {
  DashboardOutlined,
  BugOutlined,
  FileTextOutlined,
  GithubOutlined,
  CodeOutlined,
} from '@ant-design/icons';
import Dashboard from './components/Dashboard';
import SinglePrediction from './components/SinglePrediction';
import BatchPrediction from './components/BatchPrediction';
import CodeAnalysis from './components/CodeAnalysis';
import './App.css';

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App: React.FC = () => {
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: <Link to="/">Dashboard</Link>,
    },
    {
      key: '/code',
      icon: <CodeOutlined />,
      label: <Link to="/code">Code Analysis</Link>,
    },
    {
      key: '/single',
      icon: <BugOutlined />,
      label: <Link to="/single">Single Prediction</Link>,
    },
    {
      key: '/batch',
      icon: <FileTextOutlined />,
      label: <Link to="/batch">Batch Prediction</Link>,
    },
  ];

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout style={{ minHeight: '100vh' }}>
          <Header style={{ display: 'flex', alignItems: 'center', padding: '0 50px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginRight: 'auto' }}>
              <BugOutlined style={{ fontSize: 24, color: 'white', marginRight: 12 }} />
              <Title
                level={4}
                style={{ color: 'white', margin: 0, fontWeight: 'bold' }}
              >
                Bug Prediction System
              </Title>
            </div>
            <Menu
              theme="dark"
              mode="horizontal"
              defaultSelectedKeys={['/']}
              items={menuItems}
              style={{ flex: 1, minWidth: 0, justifyContent: 'flex-end' }}
            />
          </Header>

          <Content style={{ padding: '0 50px' }}>
            <div
              style={{
                background: colorBgContainer,
                minHeight: 'calc(100vh - 134px)',
                padding: 24,
                marginTop: 16,
                marginBottom: 16,
              }}
            >
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/code" element={<CodeAnalysis />} />
                <Route path="/single" element={<SinglePrediction />} />
                <Route path="/batch" element={<BatchPrediction />} />
              </Routes>
            </div>
          </Content>

          <Footer style={{ textAlign: 'center' }}>
            <div>
              Bug Prediction System ©{new Date().getFullYear()} | AI-Powered Software Quality Analysis
            </div>
            <div style={{ marginTop: 8 }}>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'inherit' }}
              >
                <GithubOutlined /> View on GitHub
              </a>
            </div>
          </Footer>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;