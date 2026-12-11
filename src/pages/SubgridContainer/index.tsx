import { ReactNode } from 'react';
import styles from './index.module.scss';

const SubgridContainer = ({ children }: { children: ReactNode }) => {
  return (
    <div className={styles.SubgridContainer}>
      {children}
    </div>
  );
};

export default SubgridContainer;