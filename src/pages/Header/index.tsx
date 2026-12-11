import { useEffect, useState } from 'react';
import styles from './index.module.scss';
import { useLocation } from "react-router";
import SearchInput from '@/components/SearchInput';


const Header = () => {
  const location = useLocation();
  const [isWideScreen, setIsWideScreen] = useState(() => window.innerWidth >= 768);

  // 监听窗口 resize，让 isWideScreen 跟随浏览器宽度变化
  useEffect(() => {
    const handleResize = () => setIsWideScreen(window.innerWidth >= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const visible = location.pathname === '/'
    // || location.pathname.startsWith('/search')
    || isWideScreen;

  // 在所有 Hook 调用完毕后，根据条件决定是否渲染
  if (!visible) return null;

  return (
    <div className={styles.header}>
      <div className={styles.center}>
        <SearchInput />
      </div>
    </div>
  )
}

export default Header;