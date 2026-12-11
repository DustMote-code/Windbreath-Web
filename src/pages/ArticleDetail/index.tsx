// src/pages/ArticleDetail/index.tsx  
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useSelector } from 'react-redux';
import styles from "./index.module.scss";
import { getArticleDetail, likeArticle, unlikeArticle, deleteArticle } from "@/apis/articleApi";
import type { ArticleDetail } from "@/types/Article";
import { type RootState } from '@/store';
import defaultAvatar from "@/assets/默认用户头像.jpg";
import defaultChannel from "@/assets/默认频道图片.jpg";
import { ImageViewer, Toast } from "antd-mobile";
import { useClickAnimation } from "@/hooks/useClickAnimation";
import clsx from "clsx";
import BottomBar from "./components/BottomBar";
import DragDownPopup from "./components/DragDownPanel";
import CommentCard from "./components/CommentCard";
import BottomSheet from "@/components/BottomSheetProps";
import moreVertIcon from "@/assets/more_vert_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.svg";
import { DotLoading, InfiniteScroll } from 'antd-mobile';
import type { CommentReplyVO, CommentVO } from "@/types";
import { fetchCommentReplies, fetchTopLevelComments } from "@/apis/commentApi";
import { formatRelativeTime } from "@/utils";
import useScrollToHash from "@/hooks/useScrollToHash";
import { lodashThrottle } from "@/utils"; // 添加节流函数导入
// import { rfs } from '@/utils/rfs';
import MainContainer from "../MainContainer";
import RightSidebarContainer from "../RightSidebarContainer";


const ArticleDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [article, setArticle] = useState<ArticleDetail>();
  const navigate = useNavigate();
  // 当前登录用户信息
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const currentUserId = userInfo?.id;
  const isArticleAuthor = article?.user.id === currentUserId;

  // 删除弹层状态
  const [showDeleteSheet, setShowDeleteSheet] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // 处理删除文章
  const handleDeleteArticle = async () => {
    if (!article || isDeleting) return;
    setIsDeleting(true);
    Toast.show({ icon: 'loading', content: '删除中...', position: 'bottom' });
    try {
      await deleteArticle(article.id);
      Toast.show({ content: '删除成功', position: 'bottom' });
      setShowDeleteSheet(false);
      // 延迟返回上一页
      setTimeout(() => {
        navigate(-1);
      }, 500);
    } catch {
      Toast.show({ icon: 'fail', content: '删除失败', position: 'bottom' });
    } finally {
      setIsDeleting(false);
    }
  };

  // 吸顶检测相关ref和state
  // const headerRef = useRef<HTMLDivElement>(null);
  const commentTitleRef = useRef<HTMLDivElement>(null);
  const [isHeaderSticky, setIsHeaderSticky] = useState(false);
  // const [isCommentTitleSticky, setIsCommentTitleSticky] = useState(false);


  useEffect(() => {
    if (id) {
      getArticleDetail(Number(id)).then(({ data }) => {
        if (!data) return;
        setArticle(data);
        // 点赞状态和文章数据同时设置，避免额外一次渲染
        setIsLiked(data.isLiked);
        setDisplayLikeCount(data.likeCount);
        setHasComments(data.commentCount > 0);
      });
    }
    // 组件卸载时清理点赞节流定时器
    return () => {
      if (likeTimerRef.current) {
        clearTimeout(likeTimerRef.current);
      }
    };
  }, [id]);
  // 文章内容段落分割
  const content = useMemo(() => {
    if (!article || !article.content) return '';
    return article.content.split('\n').map((line, i) => <p key={i}>{line}</p>)
  }, [article]);

  /**距离检测吸顶*/
  useEffect(() => {
    // 使用节流优化滚动事件处理
    const handleScroll = lodashThrottle(() => {
      // 使用window.scrollY检测页面滚动位置，性能更好
      setIsHeaderSticky(window.scrollY > 0);

      // 评论标题元素距离视口x轴的距离小于或等于155px(第一个吸顶元素的高度)时吸顶
      // if (commentTitleRef.current) {
      //   setIsCommentTitleSticky(commentTitleRef.current.getBoundingClientRect().top <= rfs(156));
      // }
    }, 16); // 约60fps

    window.addEventListener("scroll", handleScroll);
    // 初始检测一次
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      // 清除节流函数的定时器
      handleScroll.cancel();
    };
  }, []);

  /**使用自定义Hook管理点赞图标点击动画*/
  const { getModuleAnimationClassName: getModuleAnimationClassNameLikeIcon, triggerAnimation: triggerAnimationLikeIcon } = useClickAnimation({
    duration: 300
  });

  // 管理点赞状态和数量，直接从 article prop 初始化
  // 管理点赞状态和数量（点赞操作乐观更新使用）
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [displayLikeCount, setDisplayLikeCount] = useState<number>(0);
  // loading 状态
  const loadingRef = useRef<boolean>(false);

  // 点赞节流锁（锁本身不需要触发渲染，用 ref 存）
  const likeCoolingRef = useRef<boolean>(false);
  const likeTimerRef = useRef<number | null>(null);

  // 处理点赞图标点击
  // 节流锁用 ref（不需要触发渲染），业务逻辑直接读 state（每次 render 重建函数 = 闭包永远最新）
  const handleClickLike = async () => {
    if (likeCoolingRef.current) return;
    if (loadingRef.current) return;
    if (!article) return;

    // 进入冷却
    likeCoolingRef.current = true;
    likeTimerRef.current = window.setTimeout(() => {
      likeCoolingRef.current = false;
      likeTimerRef.current = null;
    }, 400);

    triggerAnimationLikeIcon();

    // 乐观更新
    const isLikedNow = isLiked;
    const countNow = displayLikeCount;
    setIsLiked(!isLikedNow);
    setDisplayLikeCount(isLikedNow ? countNow - 1 : countNow + 1);

    loadingRef.current = true;
    Toast.show({ icon: 'loading', position: 'bottom' });

    try {
      if (isLikedNow) {
        await unlikeArticle(article.id);
        Toast.show({ content: '取消点赞成功', position: 'bottom' });
      } else {
        await likeArticle(article.id);
        Toast.show({ content: '点赞成功', position: 'bottom' });
      }
    } catch {
      Toast.show({
        icon: 'fail',
        content: isLikedNow ? '取消点赞失败' : '点赞失败',
        position: 'bottom',
      });
      setIsLiked(isLikedNow);
      setDisplayLikeCount(countNow);
    } finally {
      loadingRef.current = false;
    }
  };
  const [favoriteIsHover, setFavoriteIsHover] = useState(false);

  /**使用自定义Hook管理关注按钮点击动画*/
  const { getModuleAnimationClassName: getModuleAnimationClassNameFollowBtn, triggerAnimation: triggerAnimationFollowBtn } = useClickAnimation({
    duration: 300
  });

  /**关注事件*/
  const handleClickFollow = () => {
    triggerAnimationFollowBtn();
  };

  /**使用自定义Hook管理分享按钮点击动画*/
  const { getModuleAnimationClassName: getModuleAnimationClassNameShareBtn, triggerAnimation: triggerAnimationShareBtn } = useClickAnimation({
    duration: 300
  });

  /**分享事件*/
  const handleClickShare = () => {
    navigator.clipboard.writeText(import.meta.env.VITE_BASE_URL + `/article/${article?.id}`);
    Toast.show({
      content: '分享链接已复制',
      position: 'bottom',
    });
    console.log('分享图标点击事件触发');
    triggerAnimationShareBtn();
  };


  /**时间格式化*/
  const timeInfo = useMemo(() => {
    return formatRelativeTime(article?.createTime || '');
  }, [article?.createTime]);


  const [hasComments, setHasComments] = useState(false)

  const [comments, setComments] = useState<CommentVO[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)

  // 获取一级评论列表
  const loadComments = useCallback(async () => {
    if (!article || loading || !hasMore) return
    setLoading(true)
    try {
      const { data } = await fetchTopLevelComments({ articleId: article.id, page })
      const list = data ?? []
      if (list.length === 0) return
      // setComments(prev => [...prev, ...list])
      // 如果返回的评论id虚拟回显已经在replies回显了，就不添加
      setComments(prev => {
        // 创建一个现有回复ID的集合，用于快速查找
        const existingIds = new Set(prev.map(reply => reply.id));
        // 过滤出新的回复（不在现有回复列表中的）
        const newRes = list.filter(reply => !existingIds.has(reply.id));
        // 只添加新的回复
        return [...prev, ...newRes];
      })
      setHasMore(list.length === 15)
      setPage(prev => prev + 1)
    } finally {
      setLoading(false)
    }
  }, [article, loading, hasMore, page])

  // 锚点跳转钩子
  const { scrollToElement } = useScrollToHash();
  // 是否滚动过
  const scrolledRef = useRef<boolean>(false);

  // 创建一个可以直接滚动到指定元素ID的函数
  const scrollToElementById = useCallback((elementId: string) => {
    const tryScroll = (retries = 10) => {
      const targetElement = document.getElementById(elementId);
      if (targetElement) {
        console.log(`找到ID为 ${elementId} 的元素:`, targetElement);
        requestAnimationFrame(() => {
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        });
      } else if (retries > 0) {
        // 如果没找到元素，延迟后重试
        console.log(`未找到ID为 ${elementId} 的元素，${retries} 次重试机会`);
        setTimeout(() => tryScroll(retries - 1), 50);
      } else {
        console.log(`无法找到ID为 ${elementId} 的元素，即使经过多次重试`);
      }
    };

    tryScroll();
  }, []);

  useEffect(() => {
    // 检查是否需要锚点跳转，以及是否已对当前文章滚动过
    if (location.hash !== '#comment-section' || !article || scrolledRef.current) {
      return;
    }

    // 如果评论区没有评论，或者评论已经加载过，则直接锚点跳转
    if (article && article.commentCount === 0) {
      console.log('没有评论，直接锚点跳转');
      scrolledRef.current = true;
      scrollToElement();
    }

    // 如果文章有评论但还没加载，则手动触发 InfiniteScroll 加载
    if (article.commentCount > 0) {
      console.log('文章有评论但尚未加载，手动触发 InfiniteScroll');
      scrolledRef.current = true;
      // 异步加载评论
      loadComments().then(() => {
        // 滚动到评论区域
        scrollToElement();
      });
    }
  }, [article, scrollToElement, loadComments]);

  // 添加BottomBar输入状态控制
  const [isBottomBarActive, setIsBottomBarActive] = useState(false);
  const [CommentTarget, setCommentTarget] = useState<CommentVO | null>(null);

  // 评论发送成功回调
  const handleSendSuccess = async (comment: CommentVO) => {
    // 重新加载评论列表
    // await loadComments();

    // 如果hasComments为false，则不进行乐观更新评论UI，直接改变hasComments状态
    if (!hasComments) {
      setHasComments(true);
    } else {
      // 乐观更新评论UI
      // 判断是发送一级评论还是回复一级评论
      if (CommentTarget) {
        // 如果是回复一级评论，乐观更新评论UI，将评论回复数+1
        setComments(prev => prev.map(comment => comment.id === CommentTarget.id ? { ...comment, replyCount: comment.replyCount + 1 } : comment));
      } else {
        // 如果是发送一级评论，乐观更新评论UI，将评论添加到评论列表最前
        setComments(prev => [comment, ...prev]);
        // 使用js锚点滚动到新发送的评论
        scrollToElementById(`${comment.id}`);
      }
    }

    // 清除回复信息并关闭BottomBar
    setCommentTarget(null);
    setIsBottomBarActive(false);
  };

  // 添加回复列表弹窗状态管理
  const [showRepliesPopup, setShowRepliesPopup] = useState(false);
  const [pepliesPopupComment, setRepliesPopupComment] = useState<CommentVO | null>
    (null);
  const [repliesHasMore, setRepliesHasMore] = useState(true)
  const [replies, setReplies] = useState<CommentReplyVO[]>([])
  // 添加回复列表的分页状态
  const [repliesPage, setRepliesPage] = useState(1)
  const [isReplyBottomBarActive, setIsReplyBottomBarActive] = useState(false);
  const [replyTarget, setReplyTarget] = useState<CommentReplyVO | CommentVO | null>(null)

  // 处理查看所有回复
  const loadReplies = useCallback(async () => {
    // 简化条件检查，只保留必要的检查
    if (!pepliesPopupComment || !repliesHasMore) return;

    try {
      const { data } = await fetchCommentReplies({ parentId: pepliesPopupComment.id, page: repliesPage });
      const list = data ?? []
      // 如果返回的评论id虚拟回显已经在replies回显了，就不添加
      setReplies(prev => {
        // 创建一个现有回复ID的集合，用于快速查找
        const existingIds = new Set(prev.map(reply => reply.id));
        // 过滤出新的回复（不在现有回复列表中的）
        const newReplies = list.filter(reply => !existingIds.has(reply.id));
        // 只添加新的回复
        return [...prev, ...newReplies];
      })
      setRepliesHasMore(list.length === 15)
      setRepliesPage(prev => prev + 1)
    } catch (error) {
      // 添加错误处理
      console.error('获取回复列表失败:', error);
    }
  }, [pepliesPopupComment, repliesHasMore, repliesPage]);

  // 处理查看回复列表
  const handleViewReplies = useCallback((comment: CommentVO) => {
    setRepliesPopupComment(comment);
    setShowRepliesPopup(true);
    // 重置回复列表和分页状态
    setReplies([]);
    setRepliesPage(1);
    setRepliesHasMore(true);
  }, []);

  // 关闭回复列表弹窗
  const handleCloseRepliesPopup = useCallback(() => {
    setShowRepliesPopup(false);
    setRepliesPopupComment(null);
  }, []);

  // 处理回复发送成功
  const handleReplySendSuccess = useCallback((newReply: CommentReplyVO) => {
    // 将新回复添加到回复列表中
    setReplies(prev => [...prev, newReply]);

    // 打印发送成功添加评论
    console.log('发送成功添加评论：', newReply);

    // 更新原评论的回复数
    if (pepliesPopupComment) {
      setRepliesPopupComment(prev => prev ? {
        ...prev,
        replyCount: prev.replyCount + 1
      } : null);
    }

    // 同时更新主评论列表中的回复数
    setComments(prev => prev.map(comment =>
      comment.id === pepliesPopupComment?.id
        ? { ...comment, replyCount: comment.replyCount + 1 }
        : comment
    ));
  }, [pepliesPopupComment]);

  // 从主评论列表中移除已删除的评论
  const handleDeleteFromMainComments = useCallback((commentId: number) => {
    setComments(prev => prev.filter(c => c.id !== commentId));
  }, []);

  // 从回复列表中移除已删除的回复
  const handleDeleteFromReplies = useCallback((replyId: number) => {
    setReplies(prev => prev.filter(r => r.id !== replyId));
  }, []);
  const articleDetailPageRef = useRef<HTMLDivElement>(null);
  return (
    <MainContainer
      content={
        <Fragment>
          <div className={styles.articleDetailPage} ref={articleDetailPageRef}>
            {/* 站位 position: fixed; */}
            {/* <div
              className={styles.headerPlaceholder}
              ref={headerRef}
              style={{ height: (155 / 3.5) }}>
            </div> */}
            {/* 头部吸顶（用距离检测切换类名） */}
            <div
              className={clsx(styles.header
                , isHeaderSticky
                // && !isCommentTitleSticky
                && styles.StickyActive
              )}>
              <div className={styles.back}
                onClick={() => navigate(-1)}>
                <md-ripple />
                <svg className={styles.backIcon} viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4385" ><path d="M376.235 512l356.382-356.382c15.621-15.621 15.621-40.948 0-56.568-15.621-15.621-40.947-15.621-56.568 0L291.383 483.716c-15.621 15.621-15.621 40.947 0 56.568L676.049 924.95c15.621 15.621 40.947 15.621 56.568 0s15.621-40.947 0-56.568L376.235 512z" p-id="4386"></path></svg>
              </div>
              <div className={styles.channel} onClick={e => {
                e.stopPropagation()
                navigate(`/channel/${article?.channel.id}`);
              }}>
                <md-ripple />
                {/* src\assets\默认用户头像.jpg */}
                {/* src\pages\ArticleDetail\index.tsx */}
                <img className={styles.channelImg} src={article?.channel.imageUrl || defaultChannel} alt="channel" loading="lazy" />
                <span className={styles.channelName}>{article?.channel.channelName}</span>
                <svg className={styles.channelIcon} viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4873" ><path d="M647.765 512L291.383 155.618c-15.621-15.621-15.621-40.948 0-56.568 15.621-15.621 40.947-15.621 56.568 0l384.666 384.666c15.621 15.621 15.621 40.947 0 56.568L347.951 924.95c-15.621 15.621-40.947 15.621-56.568 0s-15.621-40.947 0-56.568L647.765 512z" p-id="4874"></path></svg>
              </div>
            </div>
            {/* 文章卡片 */}
            <div
              className={styles.articleCard}>
              {/* 用户信息 */}
              <div className={styles.userInfo}>
                <Link to={`/user/${article?.user.id}`}>
                  <div className={styles.left}
                    style={{ position: "relative" }}>
                    {/* <md-ripple /> */}
                    {/* 头像 */}
                    <img className={styles.avatar} src={article?.user.imageUrl || defaultAvatar} alt="avatar" loading="lazy" />
                    {/* 用户信息 */}
                    <div className={styles.userInfoBox}>
                      {/* 用户信息top */}
                      {/* 昵称、等级、楼主标签 */}
                      <div className={styles.userMeta}>
                        <span className={styles.nickname}>{article?.user.nickname}</span>
                        {/* <span className={styles.level}>Lv.{article.user.level}</span> */}
                        {/* <span className={styles.authorTag}>楼主</span> */}
                      </div>
                      {/* 用户信息bottom */}
                      <span className={styles.time}>{timeInfo}</span>
                    </div>
                    <md-ripple />
                  </div>
                </Link>
                {/* 关注按钮和更多操作 */}
                <div className={styles.userActions}>
                  {!isArticleAuthor && (
                    <div className={getModuleAnimationClassNameFollowBtn(styles.followBtn, styles.iconAnimate)} onClick={handleClickFollow}>关注</div>
                  )}
                  {isArticleAuthor && (
                    <div className={styles.moreBtn} onClick={() => setShowDeleteSheet(true)}>
                      <img src={moreVertIcon} alt="更多" />
                    </div>
                  )}
                </div>
              </div>
              {/* 标题 */}
              <div className={styles.title + ' text-18'}>{article?.title}</div>
              {/* 内容 */}
              <div className={styles.content}>{content}</div>
              {/* 图片 */}
              {Array.isArray(article?.mediaUrls) && article?.mediaUrls.length > 0 && article?.mediaType === 1 && (
                <div className={styles.images}>
                  {article.mediaUrls.map(imgUrl => (
                    <div className={styles.imageItem} key={imgUrl}>
                      <div className={styles.imageBox} key={imgUrl}>
                        <img key={imgUrl}
                          src={imgUrl}
                          onClick={() => ImageViewer.Multi.show({
                            images: article.mediaUrls,
                            defaultIndex: article.mediaUrls.findIndex(image => image === imgUrl),
                          })}
                          alt="cover" loading="lazy" />
                        <div className={styles.imageMask}></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {/* 互动 */}
              <div className={styles.cardFooter}>
                {/* 分享 */}
                <div className={styles.cardFooterItem} onClick={handleClickShare}>
                  <md-ripple />
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                    className={getModuleAnimationClassNameShareBtn(styles.icon, styles.iconAnimate)}
                  >
                    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                    <path d="M13 4v4c-6.575 1.028 -9.02 6.788 -10 12c-.037 .206 5.384 -5.962 10 -6v4l8 -7l-8 -7" />
                  </svg>
                  <span className={styles.cardFooterItemText}></span>
                </div>
                {/* 点赞 detail */}
                <div className={clsx(styles.cardFooterItem,
                  styles.favorite,
                  {
                    [styles['is-active']]: isLiked,
                    [styles['is-hover']]: favoriteIsHover,
                  })}
                  onClick={handleClickLike}
                  // 鼠标悬停时添加hover类名
                  onPointerEnter={(e) => {
                    console.log('onPointerEnter ', e.pointerType);
                    if (e.pointerType !== "mouse") return;
                    setFavoriteIsHover(true);
                  }}
                  onPointerLeave={(e) => {
                    console.log('onPointerLeave ', e.pointerType);
                    if (e.pointerType !== "mouse") return;
                    setFavoriteIsHover(false);
                  }}>

                  <md-ripple></md-ripple>
                  <span
                    className={clsx(
                      getModuleAnimationClassNameLikeIcon(styles.icon, styles.iconAnimate))}
                  >favorite</span>
                  <span className={styles.cardFooterItemText}>
                    {displayLikeCount > 0 ? displayLikeCount : ''}
                  </span>
                </div>
              </div>
            </div>
            {/* 评论区 */}
            <div id="comment-section" className={styles.commentSection} >
              {/* 评论区标题吸顶（用距离检测切换类名） */}
              <div ref={commentTitleRef} className={clsx(styles.commentTitle
                // , isCommentTitleSticky && styles.StickyActive
              )}>
                <div className={styles.commentViewFilter}>
                  <span className={clsx(styles.commentViewFilterItem, styles.active)}>全部回复</span>
                  <span className={styles.commentViewFilterItem}>楼主回复</span>
                </div>
                {/* 评论显示模式 */}
                <div className={styles.commentMode}>
                  <div className={styles.commentModeItem}>热门</div>
                  <div className={clsx(styles.commentModeItem, styles.active)}>正序</div>
                  <div className={styles.commentModeItem}>倒序</div>
                </div>
              </div>
              {/* 评论列表 */}
              {hasComments ? (
                <div className={styles.commentList}>
                  {comments.map((comment) => (
                    <CommentCard
                      key={comment.id}
                      comment={comment}
                      articleAuthorId={article?.user.id}
                      onViewAllReplies={handleViewReplies}
                      articleId={article!.id}
                      onClickCommentCard={() => {
                        // 弹出BottomBar，并传入评论信息
                        setCommentTarget(comment);
                        // 激活BottomBar输入框
                        setIsBottomBarActive(true);
                      }}
                      onDeleteSuccess={handleDeleteFromMainComments}

                    />
                  ))}
                  <InfiniteScroll loadMore={loadComments} hasMore={hasMore}>
                    {hasMore ? (
                      <>
                        <span>Loading</span>
                        <DotLoading />
                      </>
                    ) : (
                      <div className={styles.noMore}>
                        <div></div>
                        <span> 已加载全部回复 </span>
                        <div></div>
                      </div>
                    )}
                  </InfiniteScroll>
                </div>
              ) : (
                <div className={styles.empty}>暂无评论，快来发一条吧！</div>
              )}
            </div>
            {/* 底部输入栏 */}
            {/* 移动到底部的DragDownPopup组件中，当不在弹窗中时显示主评论输入栏 */}
            {/* {!showRepliesPopup && ( */}
            <BottomBar
              isInputActive={isBottomBarActive}
              articleId={article?.id}
              CommentTarget={CommentTarget}
              onSendSuccess={handleSendSuccess}
              onInputActiveChange={setIsBottomBarActive}
              onClose={() => {
                setCommentTarget(null);
                setIsBottomBarActive(false);
              }}
            />
            {/* )} */}

            {/* 删除文章弹层 */}
            <BottomSheet visible={showDeleteSheet} onClose={() => setShowDeleteSheet(false)} style={{ maxWidth: '756px' }}>
              <div className={styles.deleteSheetContent}>

                <button
                  className={styles.deleteConfirmBtn}
                  onClick={handleDeleteArticle}
                  disabled={isDeleting}
                >
                  {isDeleting ? '删除中...' : '删除'}
                </button>
                <button
                  className={styles.deleteCancelBtn}
                  onClick={() => setShowDeleteSheet(false)}
                  disabled={isDeleting}
                >
                  取消
                </button>
              </div>
            </BottomSheet>

            {/* 回复列表弹窗 */}
            {pepliesPopupComment && (
              <DragDownPopup
                visible={showRepliesPopup}
                onClose={handleCloseRepliesPopup}
                title={`回复列表 (${pepliesPopupComment.replyCount}条)`}
              >
                <div className={styles.repliesList}>
                  {/* 原评论 */}
                  <div className={styles.originalCommentWrapper}>
                    <CommentCard
                      comment={pepliesPopupComment!}
                      onClickCommentCard={() => {
                        // 弹出BottomBar，并传入评论信息
                        setReplyTarget(pepliesPopupComment!);
                        // 激活BottomBar输入框
                        setIsReplyBottomBarActive(true);
                      }}
                      articleAuthorId={article?.user.id}
                      preview={false}
                      articleId={article!.id}
                      onDeleteSuccess={(id) => {
                        handleDeleteFromMainComments(id);
                        handleCloseRepliesPopup();
                      }}
                    />
                  </div>

                  {/* 回复列表 */}
                  <div className={styles.repliesContainer}>
                    {replies.map((reply) => (
                      <CommentCard
                        key={reply.id}
                        comment={reply}
                        articleAuthorId={article?.user.id}
                        onClickCommentCard={() => {
                          // 弹出BottomBar，并传入评论信息
                          setReplyTarget(reply);
                          // 激活BottomBar输入框
                          setIsReplyBottomBarActive(true);
                        }}
                        articleId={article!.id}
                        onDeleteSuccess={handleDeleteFromReplies}
                      />
                    ))}
                    <InfiniteScroll loadMore={loadReplies} hasMore={repliesHasMore}>
                      {repliesHasMore ? (
                        <>
                          <span>Loading</span>
                          <DotLoading />
                        </>
                      ) : (
                        <div className={styles.noMore}>
                          <div></div>
                          <span> 已加载全部回复 </span>
                          <div></div>
                        </div>
                      )}
                    </InfiniteScroll>
                  </div>
                </div>

                <BottomBar
                  CommentTarget={pepliesPopupComment}
                  replyTarget={replyTarget}
                  articleId={article?.id}
                  onReplySendSuccess={handleReplySendSuccess}
                  isInputActive={isReplyBottomBarActive}
                  onInputActiveChange={setIsReplyBottomBarActive}
                  onClose={() => {
                    setCommentTarget(null);
                    setReplyTarget(null);
                    setIsReplyBottomBarActive(false);
                  }}
                />
              </DragDownPopup>
            )}
          </div >
        </Fragment >
      }
      sidebar={< RightSidebarContainer > <div></div></RightSidebarContainer >}
    >
    </MainContainer >
  );
};

export default ArticleDetail;