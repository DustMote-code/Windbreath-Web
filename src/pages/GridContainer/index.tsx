import { ReactNode, useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import styles from './index.module.scss';

const GridContainer = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const [isWideScreen, setIsWideScreen] = useState(() => window.innerWidth >= 768);
  console.log("GridContainer isWideScreen:", isWideScreen);

  // 监听窗口 resize，让 isWideScreen 跟随浏览器宽度变化
  useEffect(() => {
    const handleResize = () => setIsWideScreen(window.innerWidth >= 768);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize)
      console.log("GridContainer removeEventListener");

    };
  }, []);
  const visible = location.pathname === '/' || location.pathname.startsWith('/search') || isWideScreen;
  console.log("GridContainer visible:", visible);

  return (
    <div className={styles.gridContainer}
    // style={{ paddingTop: visible ? '56px' : '0px' }}
    >
      {children}
    </div>
  );
};
export default GridContainer;