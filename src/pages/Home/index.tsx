import { Fragment, useEffect, useState } from "react";
import styles from "./index.module.scss";
import { getArticleList } from "@/apis/articleApi";
import type { ArticleHomeCardList } from "@/types";
import ArticleCard from "@/components/ArticleCard";
import { InfiniteScroll, PullToRefresh } from "antd-mobile";
import { rfs } from '@/utils/rfs';
import './index.css';
import MainContainer from "../MainContainer";
import RightSidebarContainer from "../RightSidebarContainer";
import SearchInput from "@/components/SearchInput";

const Home = () => {
  const [articleList, setArticleList] = useState<ArticleHomeCardList>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  /**
   * @description 上拉加载
   */
  const loadMore = async () => {
    await getArticleListFn(pageNumber);
  };

  /**
   * @description 获取文章列表
   */
  const getArticleListFn = async (pageNumber: number) => {
    const { data } = await getArticleList(pageNumber)
    const list = data ?? []
    if (list.length > 0) {
      setArticleList([...articleList, ...list]);
      setPageNumber(pageNumber + 1);
    } else {
      setHasMore(false);
    }
  };

  useEffect(() => {
    // getArticleList(1).then((res) => {
    //   setArticleList(res);
    //   setPageNumber(2);
    // });
  }, [])

  /**
   * @description 下拉刷新
   */
  const onRefresh = async () => {
    await getArticleListFn(pageNumber)
  };

  return (

    <div className={styles.home}>

      <>
        <MainContainer
          content={
            <Fragment>
              <PullToRefresh onRefresh={onRefresh}
                threshold={rfs(301)}
              >
                {/* 动态渲染文章卡片 */}
                {articleList.length > 0 ? (
                  articleList.map((article, index) => (
                    <Fragment key={article.id || index}>
                      <ArticleCard article={article} cardType="home" />
                      <hr className={styles.borderBNeutralBorderWeak} />
                    </Fragment>
                  ))
                ) : (
                  <div></div>
                )}
              </PullToRefresh>
              <InfiniteScroll loadMore={loadMore} hasMore={hasMore} />
            </Fragment>
          }
          sidebar={<RightSidebarContainer><div className={styles.searchInputContainer} style={{ padding: '12px 0 0 0' }}><SearchInput /></div></RightSidebarContainer>}
        >
        </MainContainer>
      </>
    </div >
  );
};

export default Home;