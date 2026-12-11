import { ReactNode } from 'react';
import styles from './index.module.scss';

const LeftSidebarContainer = ({ children }: { children: ReactNode }) => {
  return (
    <div className={styles.leftSidebarContainer}>
      <div className={styles.leftSidebarContent}>
        {children}
      </div>
    </div>
  );
};

export default LeftSidebarContainer;