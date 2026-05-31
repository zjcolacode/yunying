import { useMemo, useState } from 'react';
import { Layout, Menu, Avatar, Badge, Tooltip } from 'antd';
import type { MenuProps } from 'antd';
import {
  DashboardOutlined,
  CustomerServiceOutlined,
  EditOutlined,
  NotificationOutlined,
  CommentOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  SearchOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const { Sider, Header, Content } = Layout;

interface NavItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    key: '/dashboard',
    label: '数据看板',
    icon: <DashboardOutlined />,
    description: 'Performance Overview',
  },
  {
    key: '/customer-service',
    label: '智能客服',
    icon: <CustomerServiceOutlined />,
    description: 'Conversational AI',
  },
  {
    key: '/copywriter',
    label: '商品文案',
    icon: <EditOutlined />,
    description: 'Listing Copy',
  },
  {
    key: '/marketing',
    label: '营销内容',
    icon: <NotificationOutlined />,
    description: 'Campaign Studio',
  },
  {
    key: '/review-analysis',
    label: '评价分析',
    icon: <CommentOutlined />,
    description: 'Review Insights',
  },
];

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const activeItem = useMemo(() => {
    return (
      NAV_ITEMS.find((item) => location.pathname.startsWith(item.key)) ??
      NAV_ITEMS[0]
    );
  }, [location.pathname]);

  const menuItems: MenuProps['items'] = NAV_ITEMS.map((item) => ({
    key: item.key,
    icon: item.icon,
    label: item.label,
  }));

  return (
    <Layout className="app-shell">
      <Sider
        width={240}
        collapsedWidth={76}
        collapsed={collapsed}
        trigger={null}
        className="app-sider"
      >
        <div className="app-brand">
          <div className="app-brand__mark" aria-hidden="true">
            <span className="app-brand__mark-dot" />
            <span className="app-brand__mark-dot app-brand__mark-dot--alt" />
          </div>
          {!collapsed && (
            <div className="app-brand__text">
              <span className="app-brand__zh">运营数字员工</span>
              <span className="app-brand__en">
                <em>yunying</em> · digital workforce
              </span>
            </div>
          )}
        </div>

        <div className="app-sider__divider" />

        {!collapsed && (
          <div className="app-sider__section-label">Workspace</div>
        )}

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[activeItem.key]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          className="app-menu"
        />

        <div className="app-sider__footer">
          {!collapsed ? (
            <div className="app-sider__status">
              <span className="app-sider__status-dot" />
              <div>
                <div className="app-sider__status-label">服务运行中</div>
                <div className="app-sider__status-meta">all systems · v0.1</div>
              </div>
            </div>
          ) : (
            <Tooltip title="服务运行中" placement="right">
              <span className="app-sider__status-dot app-sider__status-dot--solo" />
            </Tooltip>
          )}
        </div>
      </Sider>

      <Layout className="app-main">
        <Header className="app-header">
          <div className="app-header__left">
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="app-header__toggle"
              aria-label="切换侧边栏"
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </button>

            <div className="app-header__title">
              <span className="app-header__crumb">Workspace</span>
              <span className="app-header__sep">/</span>
              <span className="app-header__current">
                {activeItem.label}
                <em>{activeItem.description}</em>
              </span>
            </div>
          </div>

          <div className="app-header__right">
            <button
              type="button"
              className="app-header__icon"
              aria-label="搜索"
            >
              <SearchOutlined />
            </button>
            <button
              type="button"
              className="app-header__icon"
              aria-label="通知"
            >
              <Badge dot offset={[-2, 2]} color="#1677ff">
                <BellOutlined />
              </Badge>
            </button>
            <div className="app-header__user">
              <Avatar
                size={36}
                style={{ background: '#0b1f3a', color: '#fff' }}
                icon={<UserOutlined />}
              />
              <div className="app-header__user-meta">
                <span className="app-header__user-name">运营管理员</span>
                <span className="app-header__user-role">Admin · 总部</span>
              </div>
            </div>
          </div>
        </Header>

        <Content className="app-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
