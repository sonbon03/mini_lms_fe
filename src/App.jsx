import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
  UserOutlined,
  TeamOutlined,
  ScheduleOutlined,
  CreditCardOutlined,
} from '@ant-design/icons';
import ParentsPage from './pages/ParentsPage';
import StudentsPage from './pages/StudentsPage';
import ClassesPage from './pages/ClassesPage';
import SubscriptionsPage from './pages/SubscriptionsPage';
import './App.css';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: 'parents', icon: <UserOutlined />, label: <NavLink to="/parents">Phụ huynh</NavLink> },
  { key: 'students', icon: <TeamOutlined />, label: <NavLink to="/students">Học sinh</NavLink> },
  { key: 'classes', icon: <ScheduleOutlined />, label: <NavLink to="/classes">Lớp học</NavLink> },
  { key: 'subscriptions', icon: <CreditCardOutlined />, label: <NavLink to="/subscriptions">Gói học</NavLink> },
];

function App() {
  return (
    <Router>
      <Layout style={{ minHeight: '100vh' }}>
        <Sider breakpoint="lg" collapsedWidth="0">
          <div className="logo">Mini LMS</div>
          <Menu theme="dark" mode="inline" items={menuItems} />
        </Sider>
        <Layout>
          <Header className="app-header">
            <h2 style={{ color: '#fff', margin: 0 }}>Hệ thống quản lý học sinh</h2>
          </Header>
          <Content style={{ margin: '24px 16px', padding: 24, background: '#fff', borderRadius: 8 }}>
            <Routes>
              <Route path="/" element={<Navigate to="/parents" replace />} />
              <Route path="/parents" element={<ParentsPage />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/classes" element={<ClassesPage />} />
              <Route path="/subscriptions" element={<SubscriptionsPage />} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </Router>
  );
}

export default App;
