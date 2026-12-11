import { NavLink, useLocation } from 'react-router';
import styles from './index.module.scss';
import MyMdRipple from '../MyMDWRipple';
// 应该显示 TabBar 的路由白名单
const TABBAR_ROUTES = ['/', '/channels', '/messages', '/profile'];
const TabBar = () => {
  // useLocation 是响应式的，路由变化时组件会自动重新渲染
  const location = useLocation();
  if (!TABBAR_ROUTES.includes(location.pathname)) {
    return null;
  }
  return (
    <>
      {/* 占位div */}
      <div className={styles.placeholder} style={{ height: '51px' }} />
      <div className={styles.TabBar}>
        <NavLink className={({ isActive }) => isActive ? styles.Active : ''} to="/">
          <div
            className={styles.TabItem}
          >
            <MyMdRipple />
            <span className={`${styles.materialSymbolsRoundedVariableHome} ${styles.icon}`} translate='no'>home</span>
            <span className={styles.Title}>首页</span>
          </div>
        </NavLink>
        <NavLink to="/publish">
          <div className={styles.TabItem}
          >
            <MyMdRipple />
            {/* 按钮外壳，圆角 */}
            <div className={styles.TabAdd}>
              {/* svg外壳 */}
              <div className={styles.AddIconWrapper}>
                <svg viewBox="0 0 28 28" fill="none" className={styles.AddIcon}>
                  <path d="M14 5V23" stroke="white" strokeWidth="5" strokeLinecap="round" />
                  <path d="M5 14H23" stroke="white" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>
        </NavLink>
        <NavLink className={({ isActive }) => isActive ? styles.Active : ''} to="/profile">
          <div
            className={styles.TabItem}
          >
            <MyMdRipple />
            <span className={`${styles.materialSymbolsRoundedVariablePerson} ${styles.icon}`} translate='no'>person</span>
            <span className={styles.Title}>我的</span>
          </div>
        </NavLink>
      </div>
    </>

  );

};

export default TabBar;