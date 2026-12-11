import { ReactNode } from 'react';
import styles from './index.module.scss';

const MainContainer = ({ sidebar, content }: { sidebar: ReactNode, content: ReactNode }) => {
  return (
    <div className={styles.mainContainer}>
      <div className={styles.content}>
        {content}
      </div>
      <div className={styles.sidebar}>
        {sidebar}
      </div>
    </div>
  );
};

export default MainContainer;