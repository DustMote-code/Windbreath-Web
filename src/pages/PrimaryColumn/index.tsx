import { Outlet } from "react-router";
import styles from "./index.module.scss";

const PrimaryColumn = () => {
  return (
    < div className={styles.primaryColumn} >
      <Outlet />
    </div >
  );
};

export default PrimaryColumn;