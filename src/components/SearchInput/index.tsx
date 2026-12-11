import { useEffect, useState } from 'react';
import styles from './index.module.scss';
import { useLocation, useNavigate } from "react-router";


const SearchInput = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [keyword, setKeyword] = useState('');
  const [isWideScreen, setIsWideScreen] = useState(() => window.innerWidth >= 768);

  // 监听窗口 resize，让 isWideScreen 跟随浏览器宽度变化
  useEffect(() => {
    const handleResize = () => setIsWideScreen(window.innerWidth >= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const visible = location.pathname === '/' || location.pathname.startsWith('/search') || isWideScreen;

  // 首次渲染时，根据 URL ?keyword= 参数自动触发搜索
  useEffect(() => {
    console.log('header first load url effect.search', location.search);
    const urlKeyword = new URLSearchParams(location.search).get('keyword');
    if (urlKeyword) {
      setKeyword(urlKeyword);  // 同步到输入框
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);  // 空依赖：只在首次挂载执行一次

  // 触发搜索：跳路由 + 通知父级传递关键词给子路由
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    if (!trimmed) return;
    navigate(`/search?keyword=${encodeURIComponent(trimmed)}`);

  }

  // 在所有 Hook 调用完毕后，根据条件决定是否渲染
  if (!visible) return null;

  return (
    <div className={styles.SearchboxComponentInputContainer}>
      {/* <div className={styles.SearchboxComponentInputBox}> */}
      <form onSubmit={handleSearch}>
        <input
          className={styles.SearchboxComponentInput}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜索..."
        />
      </form>
      {/* </div> */}
      {/* <div className={styles.SearchboxComponentSearchButton}>
          </div> */}
    </div>
  )
}

export default SearchInput;
