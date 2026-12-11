import { searchArticles } from "@/apis/articleApi";
import { Fragment, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import MainContainer from "../MainContainer";
import { InfiniteScroll } from "antd-mobile";
import RightSidebarContainer from "../RightSidebarContainer";
import { ArticleDocumentCardList } from "@/types";
import ArticleCard from "@/components/ArticleCard";
import styles from "./index.module.scss";
import SearchInput from "@/components/SearchInput";

const Search = () => {
  // 直接从 URL ?keyword= 查询参数读取搜索关键词，刷新/分享链接都能正常工作
  const [searchParams] = useSearchParams();
  const searchKeyword = searchParams.get('keyword') || '';
  console.log('Search 组件启动 keyword: ' + searchKeyword);

  const [articleList, setArticleList] = useState<ArticleDocumentCardList>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // 防重复搜索：缓存上一次的 keyword
  const lastKeywordRef = useRef<string>('');
  /**
   * @description keyword 变化时重置并首次搜索（监听 Outlet context 的 searchKeyword）
   */
  useEffect(() => {
    console.log('Search effect 开始判断 ' + searchKeyword);

    if (!searchKeyword) return;
    if (searchKeyword === lastKeywordRef.current) return;
    lastKeywordRef.current = searchKeyword;

    setArticleList([]);
    setPageNumber(1);
    setHasMore(true);
  }, [searchKeyword]);

  /**
   * @description 上拉加载
   */
  const loadMore = async () => {
    if (!searchKeyword) return;
    await searchArticlesFn(searchKeyword, pageNumber, 'loadMore');
  };

  /**
   * @description 获取文章列表
   */
  const searchArticlesFn = async (kw: string, page: number, from: string) => {
    console.log('Search API 开始搜索 Keyword:' + kw + ' Page: ' + page + ' From: ' + from);
    const { data } = await searchArticles(kw, page);
    const list = data ?? []
    if (list.length > 0) {
      setArticleList(prev => [...prev, ...list]);  // 函数式更新，修复闭包陈旧值
      if (list.length === 14) setPageNumber(page + 1)
      if (list.length !== 14) setHasMore(false);
    } else {
      setHasMore(false);
    }
  };


  return (
    <div className={styles.search}>
      <>
        <MainContainer
          content={
            <Fragment>
              <div className={styles.searchInputContainer}>
                <SearchInput />
              </div>
              {/* 动态渲染文章卡片 */}
              {!searchKeyword ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                  请在顶部搜索框输入关键词
                </div>
              ) : articleList.length > 0 ? (
                articleList.map((article, index) => (
                  <Fragment key={article.id || index}>
                    <ArticleCard article={article} cardType="search" />
                    <hr className={styles.borderBNeutralBorderWeak} />
                  </Fragment>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                  {searchKeyword ? '暂无搜索结果' : ''}
                </div>
              )}
              {searchKeyword && (
                <InfiniteScroll loadMore={loadMore} hasMore={hasMore} />
              )}
            </Fragment>
          }
          sidebar={<RightSidebarContainer><div></div></RightSidebarContainer>}
        >
        </MainContainer>
      </>
    </div >
  );
};

export default Search;