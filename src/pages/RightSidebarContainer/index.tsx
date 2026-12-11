import { ReactNode } from 'react';
import styles from './index.module.scss';

const RightSidebarContainer = ({ children }: { children: ReactNode }) => {
  return (
    <div className={styles.rightSidebarContainer}>
      {children}
    </div>
  );
};

export default RightSidebarContainer;