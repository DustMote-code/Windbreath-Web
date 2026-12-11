import React, { useRef, useEffect, useState } from "react";
import type { ArticleDocumentCard, ArticleHomoCard, ArticleUserCard } from "@/types";
import { getLineCount } from "@/utils/lineCount";
import { useClickAnimation } from "@/hooks/useClickAnimation";
import styles from './index.module.scss';
// import defaultChannelAvatar from '@/assets/默认频道图片.jpg';
import defaultChannelAvatar from '@/assets/saturn (2).svg';
// import defaultUserAvatar from '@/assets/默认用户头像.jpg';
import defaultUserAvatar from '@/assets/blank-pfp-400x400 (3).svg';

import { Ellipsis, ImageViewer, Toast } from "antd-mobile";
import clsx from "clsx";
import { Link, useNavigate } from "react-router";
import { likeArticle, unlikeArticle } from "@/apis/articleApi"; //  isArticleLikedByUser
import { formatRelativeTime } from "@/utils";
import { throttleClick } from "@/utils/throttleClick";


type CardProps =
  | { article: ArticleHomoCard; cardType: "home" }
  | { article: ArticleUserCard; cardType: "channel" | "user" }
  | { article: ArticleDocumentCard; cardType: "search" | "channelSearch" };

const ArticleCard: React.FC<CardProps> = ({ article, cardType }) => {

  // 根据标题行数动态设置内容行数
  const titleRef = useRef<HTMLDivElement>(null);
  const [contentLineCount, setContentLineCount] = useState<number>(0);

  useEffect(() => {
    // 统计标题和内容当前行数
    const titleLineCount: number = getLineCount(titleRef.current);
    //标题和内容最大行数
    const maxLineCount: number = 5;
    //动态计算最大行数减去标题行数剩余的行数，根据剩余的行数限制内容行数
    const remainingLineCount: number = maxLineCount - titleLineCount;
    setContentLineCount(remainingLineCount);
  }, [article.title]);


  // 图片预览数量
  const [previewImagesCount, setPreviewImagesCount] = useState<number>(0);

  // 根据图片url动态设置图片预览数量
  useEffect(() => {
    const mediaUrls = article.mediaUrls ?? [];
    const previewImagesCount: number = mediaUrls.length;
    if (previewImagesCount > 3) {
      // 设置图片预览数量
      setPreviewImagesCount(3);
    } else {
      setPreviewImagesCount(previewImagesCount);
    }
  }, [article.mediaUrls]);

  // 根据频道名称是否溢出动态设置频道后缀的距离
  const channelNameRef = useRef<HTMLDivElement>(null);
  const channelNameSuffixRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const nameEl = channelNameRef.current;
    const suffixEl = channelNameSuffixRef.current;
    if (nameEl && suffixEl && nameEl.scrollWidth > nameEl.offsetWidth) {
      suffixEl.style.marginLeft = '-0.825rem'; // 吸附过去
    }
  }, [article]);

  // 使用自定义Hook管理分享图标点击动画
  const { getModuleAnimationClassName: getModuleAnimationClassNameShareIcon, triggerAnimation: triggerAnimationShareIcon } = useClickAnimation({
    duration: 400
  });

  // 使用自定义Hook管理评论图标点击动画
  const { getModuleAnimationClassName: getModuleAnimationClassNameCommentIcon, triggerAnimation: triggerAnimationCommentIcon } = useClickAnimation({
    duration: 300
  });

  // 使用自定义Hook管理点赞图标点击动画
  const { getModuleAnimationClassName: getModuleAnimationClassNameLikeIcon, triggerAnimation: triggerAnimationLikeIcon } = useClickAnimation({
    duration: 300
  });

  // 使用自定义Hook管理关注图标点击动画
  const { getModuleAnimationClassName: getModuleAnimationClassNameFollow, triggerAnimation: triggerAnimationFollow } = useClickAnimation({
    duration: 300
  });

  // 节流
  const handleClickShareThrottledRef = useRef<ReturnType<typeof throttleClick> | null>(null);
  if (!handleClickShareThrottledRef.current) {
    // 处理分享图标点击
    handleClickShareThrottledRef.current = throttleClick(() => {
      triggerAnimationShareIcon();
      // 将分享链接复制到剪贴板
      navigator.clipboard.writeText(import.meta.env.VITE_BASE_URL + `/article/${article.id}`);
      Toast.show({
        content: '分享链接已复制',
        position: 'bottom',
      });
      console.log('分享图标点击事件触发');
    }, 400);
  }
  const handleClickShare = handleClickShareThrottledRef.current;

  // 处理评论图标点击
  const handleClickComment = () => {
    triggerAnimationCommentIcon();
    // 锚点跳转到评论区域
    navigate(`/article/${article.id}#comment-section`);
  };

  useEffect(() => {
    setIsLiked('isLiked' in article ? article.isLiked : false);
    setDisplayLikeCount(article.likeCount);
  }, [article]);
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

  // 处理关注按钮点击
  const handleFollowClick = () => {
    triggerAnimationFollow();
  };

  const navigate = useNavigate();

  // 添加active状态控制卡片变色
  const [isActive, setIsActive] = useState<boolean>(false);

  const handleCardClick = () => {
    navigate(`/article/${article.id}`);
  };

  // 新增：使用 useRef 来判断是否发生了滚动
  const isScrollingRef = useRef<boolean>(false);
  const movingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // 新增：在组件挂载时监听全局滚动事件
  useEffect(() => {
    const handleGlobalScroll = () => {
      // 只要一发生滚动，就将 ref 设为 true
      isScrollingRef.current = true;

      // 清除之前的定时器
      if (movingTimeoutRef.current) {
        clearTimeout(movingTimeoutRef.current);
      }

      // 在事件停止后的一段时间（防抖）后重置状态
      movingTimeoutRef.current = setTimeout(() => {
        isScrollingRef.current = false;
      }, 200);
    };
    window.addEventListener('scroll', handleGlobalScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleGlobalScroll);
      if (movingTimeoutRef.current) {
        clearTimeout(movingTimeoutRef.current);
      }
    };
  }, []);

  console.log(styles.favoriteIcon)
  // 新增：使用 useRef 来管理延迟变色的定时器
  const activeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [favoriteIsHover, setFavoriteIsHover] = useState<boolean>(false);
  return (
    <div className={clsx(styles.cardContainer, {
      [styles.active]: isActive
    })}
      onClick={handleCardClick}
      // 鼠标离开卡片事件
      onPointerLeave={() => {
        console.log('鼠标离开卡片');
        // 无论是变色定时器是否执行，都要清除它
        if (activeTimeoutRef.current) {
          clearTimeout(activeTimeoutRef.current);
        }
        setIsActive(false);
      }}
      // 鼠标进入卡片事件
      onPointerEnter={() => {
        console.log('鼠标进入卡片');
        // 只有在非滚动状态下才设置变色定时器
        if (!isScrollingRef.current) {
          // 先清除可能存在的旧定时器
          if (activeTimeoutRef.current) clearTimeout(activeTimeoutRef.current);
          // 设置一个延时 50ms 的定时器
          activeTimeoutRef.current = setTimeout(() => {
            setIsActive(true);
          }, 50);
        }
      }}
      // 按下事件
      onPointerDown={() => {
        console.log('按下卡片');
        // 只有在非滚动状态下才设置变色定时器
        if (!isScrollingRef.current) {
          // 先清除可能存在的旧定时器
          if (activeTimeoutRef.current) clearTimeout(activeTimeoutRef.current);
          // 设置一个延时 50ms 的定时器
          activeTimeoutRef.current = setTimeout(() => {
            setIsActive(true);
          }, 50);
        }
      }}
      onPointerCancel={() => {
        console.log('取消移动卡片');
        // 无论是变色定时器是否执行，都要清除它
        if (activeTimeoutRef.current) {
          clearTimeout(activeTimeoutRef.current);
        }
        setIsActive(false);
      }}
      // 松开事件
      onPointerUp={() => {
        console.log('松开卡片');
        // 无论是变色定时器是否执行，都要清除它
        if (activeTimeoutRef.current) {
          clearTimeout(activeTimeoutRef.current);
        }
        setIsActive(false);
      }}
    >
      {/* 头部 */}
      <div className={styles.cardHeader}>
        {/* 频道信息 */}
        {(cardType === "home" || cardType === "search") &&
          <>
            <Link to={`/channel/${article.channelCard?.id ?? ''}`} onClick={e => e.stopPropagation()}>
              <div className={styles.left}
                style={{ position: "relative" }}
              >

                {/* 频道头像 */}
                <img className={styles.cardHeaderChannelAvatarImg} src={article.channelCard?.imageUrl ? (article.channelCard.imageUrl) : defaultChannelAvatar} alt="avatar" loading="lazy" />
                {/* 频道名称和频道描述 */}
                <div className={styles.cardHeaderText}>
                  {/* 频道名称 */}
                  <div className={styles.cardHeaderTextNameBox}>
                    <div className={styles.cardHeaderTextName}
                      ref={channelNameRef}
                    >
                      {article.channelCard?.channelName}
                    </div>
                    <span ref={channelNameSuffixRef}>频道</span>
                  </div>
                  <div className={styles.cardHeaderChannelTextDesc}>
                    {cardType === "home" &&
                      <>
                        {/* 关注量 */}
                        < span className={styles.cardHeaderChannelTextDesc}>
                          关注 {article.channelCard?.userCount}
                        </span>
                        {/* 文章量 */}
                        <span className={styles.cardHeaderChannelTextDesc}>
                          文章 {article.channelCard?.articleCount}
                        </span>
                      </>}
                  </div>
                </div>
                <md-ripple />
              </div>
            </Link>
            {/* 按钮 */}
            <div className={getModuleAnimationClassNameFollow(styles.cardHeaderButton, styles.iconAnimate)} onClick={(e) => {
              e.stopPropagation();
              handleFollowClick();
            }}
              onMouseDown={(e) => {
                e.stopPropagation();
              }}
              onTouchStart={(e) => {
                e.stopPropagation();
              }}
            >
              关注
            </div>
          </>
        }

        {/* 用户信息 */}
        {(cardType === "user" || cardType === "channel" || cardType === "channelSearch") &&
          <>
            <div className={styles.left}
              style={{ position: "relative" }} onClick={e => {
                e.stopPropagation()
                if (article.userCard?.id) navigate(`/user/${article.userCard.id}`);
              }}>
              {/* 用户头像 */}
              <img className={styles.cardHeaderUserAvatarImg} src={article.userCard?.imageUrl ? (article.userCard.imageUrl) : defaultUserAvatar} alt="avatar" loading="lazy" />
              <div className={styles.cardHeaderText}>
                {/* 用户昵称 */}
                <div className={styles.cardHeaderTextNameBox}>
                  <div className={styles.cardHeaderTextName}
                  >
                    {article.userCard?.nickname}
                  </div>
                </div>
                <div className={styles.cardHeaderUserTextDesc}>
                  {/* 用户关注量 */}
                  {cardType === "user" ? (<>
                    <span className={styles.channelName}>{article.channelCard?.channelName}</span>
                    {"频道"}
                  </>) : (<>
                    <span>{formatRelativeTime(article.lastReplyTime)}</span>
                  </>
                  )}

                </div>
              </div>
              <md-ripple />
            </div>
            {cardType !== "user" &&
              <>
                {/* 按钮 */}
                <div className={getModuleAnimationClassNameFollow(styles.cardHeaderButton, styles.iconAnimate)} onClick={(e) => {
                  e.stopPropagation();
                  handleFollowClick();
                }}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                  }}
                  onTouchStart={(e) => {
                    e.stopPropagation();
                  }}
                >
                  关注
                </div>
              </>
            }
          </>
        }
      </div>
      {/* 内容 */}
      <div className={styles.cardBody}>
        {/* 限制标题为最大两行，超出显示省略号 */}
        <div className={styles.cardBodyTitle} ref={titleRef}>{article.title}</div>
        <Ellipsis
          className={styles.cardBodyContent}
          direction='end'
          content={article?.content ?? ''}
          expandText='展开'
          // collapseText='收起'
          stopPropagationForActionButtons={['click', 'touchstart']}
          rows={contentLineCount}
        />
        {/* <div className={styles.cardBodyContent}
          style={{
            WebkitLineClamp: contentLineCount,
            lineClamp: contentLineCount,
          }}
        >
          {article.content}
        </div> */}
        {article.mediaUrls && <div className={clsx(
          styles.cardBodyImg,
          {
            [styles.cardBodyImgTwoOrThree]: previewImagesCount >= 2,
            [styles.cardBodyImgOne]: previewImagesCount === 1,
          }
        )}>
          {/* 封面图片 */}
          {/* 
          * 复制再排序是为了保证原始数据不被意外修改，避免副作用，符合 React 推荐的"不可变数据"理念。
          * 这样代码更安全、可维护，尤其是在组件复用、状态管理等场景下。
          */}
          {article.mediaUrls.slice(0, previewImagesCount).map(imgUrl => (
            <div className={styles.imageBox} key={imgUrl}>
              <img key={imgUrl}
                src={imgUrl}
                // 点击图片预览大图，使用 ImageViewer.Multi.show() 指令式
                onClick={(e) => {
                  e.stopPropagation();
                  const mediaUrls = article.mediaUrls ?? [];
                  ImageViewer.Multi.show({
                    images: mediaUrls,
                    defaultIndex: mediaUrls.findIndex(image => image === imgUrl),
                  })
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                }}
                onTouchStart={(e) => {
                  e.stopPropagation();
                }}
                alt="cover" loading="lazy" />
              <div className={styles.imageMask}></div>
            </div>
          ))}
        </div>}
      </div>
      {/* 底部 */}
      <div className={styles.cardFooter}>
        <div className={styles.cardFooterItemWrapper}
        >
          {/* 转发 */}
          <div className={styles.cardFooterItem} onClick={(e) => {
            e.stopPropagation();
            handleClickShare();
          }}>
            <md-ripple />
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
              className={getModuleAnimationClassNameShareIcon(styles.icon, styles.iconAnimate)}
            >
              <path stroke="none" d="M0 0h24v24H0z" fill="none" />
              <path d="M13 4v4c-6.575 1.028 -9.02 6.788 -10 12c-.037 .206 5.384 -5.962 10 -6v4l8 -7l-8 -7" />
            </svg>
            <span className={styles.cardFooterItemText}>

            </span>
          </div>
        </div>
        {/* 评论 */}
        <div className={styles.cardFooterItemWrapper}
        >
          <div className={styles.cardFooterItem}
            onClick={(e) => {
              e.stopPropagation();
              handleClickComment();
            }}
          >
            <md-ripple />
            <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
              className={getModuleAnimationClassNameCommentIcon(styles.icon, styles.iconAnimate)}
            >
              <path stroke="none" d="M0 0h24v24H0z" fill="none" />
              <path d="M3 20l1.3 -3.9c-2.324 -3.437 -1.426 -7.872 2.1 -10.374c3.526 -2.501 8.59 -2.296 11.845 .48c3.255 2.777 3.695 7.266 1.029 10.501c-2.666 3.235 -7.615 4.215 -11.574 2.293l-4.7 1" />
            </svg>
            <span className={styles.cardFooterItemText}>
              {article.commentCount > 0 ? article.commentCount : ''}
            </span>
          </div>
        </div>
        {/* 点赞 card */}
        <div className={styles.cardFooterItemWrapper}
        >
          <div className={clsx(styles.cardFooterItem,
            styles.favorite,
            {
              [styles['is-active']]: isLiked,
              [styles['is-hover']]: favoriteIsHover,
            })}
            onClick={(e) => {
              e.stopPropagation();
              handleClickLike();
            }}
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
            }}
          >
            <md-ripple />
            <span
              className={getModuleAnimationClassNameLikeIcon(styles.icon, styles.iconAnimate)}
            >favorite</span>
            <span className={styles.cardFooterItemText}>
              {displayLikeCount > 0 ? displayLikeCount : ''}
            </span>
          </div>
        </div>
      </div>
    </div >
  );
};

export default ArticleCard;