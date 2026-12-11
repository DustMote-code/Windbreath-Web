// import { useState } from 'react';
import TabBar from './components/TabBar';
import { NavLink, Outlet } from 'react-router';
import SubgridContainer from "../SubgridContainer";
import GridContainer from "../GridContainer";
import LeftSidebarContainer from "../LeftSidebarContainer";
import Header from "../Header";
import styles from './index.module.scss';
import MyMdRipple from './components/MyMDWRipple';
const TabBarLayout = () => {
  // 搜索关键词：Header 设置，Outlet 子路由消费
  // const [searchKeyword, setSearchKeyword] = useState('');

  return (
    <>
      <Header />
      <GridContainer>
        <LeftSidebarContainer>
          <>
            <div className={styles.scop}>
              <NavLink className={({ isActive, isPending, isTransitioning }) =>
                [
                  isPending ? "pending" : "",
                  isActive ? `${styles.active}` : "",
                  isTransitioning ? "transitioning" : "",
                ].join(" ")
              } to="/" end>
                <div className={styles.scopItem}>
                  <span className={`${styles.materialSymbolsRoundedVariableHome} ${styles.icon}`} translate='no'>home</span>
                  <MyMdRipple />
                  {/* <HomeIcon /> */}
                  <span className={styles.text}>主页 </span>
                </div>
              </NavLink>
              <NavLink className={({ isActive, isPending, isTransitioning }) =>
                [
                  isPending ? "pending" : "",
                  isActive ? `${styles.active}` : "",
                  isTransitioning ? "transitioning" : "",
                ].join(" ")
              } to="/profile" end>
                <div className={styles.scopItem}>
                  <span className={`${styles.materialSymbolsRoundedVariableMine} ${styles.icon}`} translate='no'>Mine</span>
                  <MyMdRipple />
                  {/* <MineIcon /> */}
                  <span className={styles.text}>我的 </span>
                </div>
              </NavLink>
              <NavLink className={({ isActive, isPending, isTransitioning }) =>
                [
                  isPending ? "pending" : "",
                  isActive ? `${styles.active}` : "",
                  isTransitioning ? "transitioning" : "",
                ].join(" ")
              } to="/publish" end>
                <div className={styles.scopItem}>
                  <span className={`${styles.materialSymbolsRoundedVariablePublish} ${styles.icon}`} translate='no'>Publish</span>
                  <MyMdRipple />
                  {/* <MineIcon /> */}
                  <span className={styles.text}> 发布 </span>
                </div>
              </NavLink>
              <NavLink className={({ isActive, isPending, isTransitioning }) =>
                [
                  isPending ? "pending" : "",
                  isActive ? `${styles.active}` : "",
                  isTransitioning ? "transitioning" : "",
                ].join(" ")
              } to="/search" end>
                <div className={styles.scopItem}>
                  <span className={`${styles.materialSymbolsRoundedVariableSearch} ${styles.icon}`} translate='no'>Search</span>
                  <MyMdRipple />
                  {/* <MineIcon /> */}
                  <span className={styles.text}> 搜索 </span>
                </div>
              </NavLink>
            </div>
          </>
        </LeftSidebarContainer>
        <SubgridContainer>
          <Outlet
          // context={{ searchKeyword }}
          />
          {/* <ScrollRestoration getKey={(location) => location.pathname} /> */}
        </SubgridContainer >
      </GridContainer >

      <TabBar />
    </>
  );
};
export default TabBarLayout;