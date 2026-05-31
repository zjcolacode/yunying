import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ConfigProvider, App as AntdApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';

import AppLayout from '@/components/Layout';
import Dashboard from '@/pages/Dashboard';
import CustomerService from '@/pages/CustomerService';
import CopyWriter from '@/pages/CopyWriter';
import Marketing from '@/pages/Marketing';
import ReviewAnalysis from '@/pages/ReviewAnalysis';

const themeConfig = {
  token: {
    colorPrimary: '#1677ff',
    colorInfo: '#1677ff',
    borderRadius: 10,
    fontFamily:
      "'Manrope', 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei', system-ui, sans-serif",
  },
  components: {
    Layout: {
      siderBg: '#001529',
      headerBg: '#ffffff',
      bodyBg: '#f4f5f7',
    },
    Menu: {
      darkItemBg: 'transparent',
      darkSubMenuItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(22, 119, 255, 0.18)',
      darkItemHoverBg: 'rgba(255, 255, 255, 0.06)',
      darkItemColor: 'rgba(255, 255, 255, 0.72)',
      darkItemSelectedColor: '#ffffff',
    },
  },
};

export default function App() {
  return (
    <ConfigProvider locale={zhCN} theme={themeConfig}>
      <AntdApp>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/customer-service" element={<CustomerService />} />
              <Route path="/copywriter" element={<CopyWriter />} />
              <Route path="/marketing" element={<Marketing />} />
              <Route path="/review-analysis" element={<ReviewAnalysis />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AntdApp>
    </ConfigProvider>
  );
}
