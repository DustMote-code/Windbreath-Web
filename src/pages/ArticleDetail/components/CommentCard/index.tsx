// src/pages/ArticleDetail/components/CommentCard/index.tsx
import type { CommentReplyVO, CommentVO } from '@/types';
import styles from './styles.module.scss';
import defaultAvatar from "@/assets/默认用户头像.jpg";
import deleteIcon from '@/assets/delete_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.svg';
import { formatRelativeTime } from '@/utils/timeFormat';
import { useEffect, useMemo, useRef, useState } from 'react';
import { deleteComment, likeComment, unlikeComment } from '@/apis/commentApi';
import { Toast } from 'antd-mobile';
import { useClickAnimation } from '@/hooks/useClickAnimation';
import BottomSheet from '@/components/BottomSheetProps';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import type { RootState } from '@/store';

interface Props {
  comment: CommentVO | CommentReplyVO;
  articleAuthorId?: number;
  onViewAllReplies?: (comment: CommentVO) => void;
  onClickCommentCard: () => void;
  // 不渲染回复预览
  preview?: boolean;
  articleId: number; // 添加文章ID属性用于点赞API调用
  /** 删除成功回调，父组件用于从列表中移除该评论 */
  onDeleteSuccess?: (commentId: number) => void;
  targetRef?: React.RefObject<HTMLDivElement> | null;
}

/**
 * 阻止 md-ripple 监听的 7 种原生事件向上冒泡。
 * @md-ripple 通过原生 addEventListener 直接绑定父 DOM，React 17+ 的事件委托机制下
 * React 的 e.stopPropagation() 只能阻止 React 合成事件的模拟冒泡，
 * 但原生 DOM 冒泡在 React 处理之前就已经走完了，所以拦不住。
 * 必须用原生 addEventListener + stopPropagation 在 DOM 层面物理截断事件传播。
 */
function useStopNativeBubble<T extends HTMLElement>(externalRef?: React.RefObject<T>) {
  const internalRef = useRef<T>(null);
  const ref = externalRef ?? internalRef;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stop = (e: Event) => e.stopPropagation();
    // 覆盖 ripple.js EVENTS = ['click','contextmenu','pointercancel','pointerdown','pointerenter','pointerleave','pointerup']
    const events = ['click', 'contextmenu',
      // 'pointercancel',
      'pointerdown', 'pointerenter', 'pointerleave', 'pointerup'];
    events.forEach(ev => el.addEventListener(ev, stop));
    return () => events.forEach(ev => el.removeEventListener(ev, stop));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

// 类型守卫
function isCommentVO(comment: CommentVO | CommentReplyVO): comment is CommentVO {
  return (comment as CommentVO).replyCount !== undefined;
}

const CommentCard: React.FC<Props> = ({ comment, articleAuthorId, onViewAllReplies, onClickCommentCard, preview = true, articleId, onDeleteSuccess }) => {

  // 从 Redux 获取当前登录用户信息
  const userInfo = useSelector((state: RootState) => state.user.userInfo);
  const currentUserId = userInfo?.id;
  const navigate = useNavigate();

  // 当前用户是否是评论作者
  const isCommentOwner = currentUserId !== undefined && comment.user.id === currentUserId;
  // 是否是文章作者或评论作者（都可以删除？通常只有作者本人，这里保留扩展性）
  const isAuthor = comment.user.id === articleAuthorId;

  // 更多操作抽屉状态
  const [showMoreSheet, setShowMoreSheet] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // 管理点赞状态和数量
  const [isLiked, setIsLiked] = useState<boolean>(comment.isLiked);
  const [displayLikeCount, setDisplayLikeCount] = useState<number>(comment.likeCount);

  // 使用自定义Hook管理点赞图标点击动画
  const { getModuleAnimationClassName: getModuleAnimationClassNameLikeIcon, triggerAnimation: triggerAnimationLikeIcon } = useClickAnimation({
    duration: 300
  });

  // 阻止原生事件冒泡到外层 .commentCard，避免外层 md-ripple 被内层点击触发
  const commentUserRef = useStopNativeBubble<HTMLDivElement>();
  const commentMoreRef = useStopNativeBubble<HTMLDivElement>();
  const commentLikeRef = useStopNativeBubble<HTMLDivElement>();
  const onClickCommentUser = () => {
    navigate(`/user/${comment.user.id}`);
  };

  const onClickCommentMore = () => {
    if (isCommentOwner) {
      setShowMoreSheet(true);
    }
  };
  useEffect(() => {
    const commentUserRefElement = commentUserRef.current;
    const commentMoreRefElement = commentMoreRef.current;
    const commentLikeRefElement = commentLikeRef.current;
    if (!commentUserRefElement) return;
    commentUserRefElement.addEventListener('click', onClickCommentUser);
    if (!commentMoreRefElement) return;
    commentMoreRefElement.addEventListener('click', onClickCommentMore);
    if (!commentLikeRefElement) return;
    commentLikeRefElement.addEventListener('click', likeWrapper);

    return () => {
      commentUserRefElement.removeEventListener('click', onClickCommentUser);
      commentMoreRefElement.removeEventListener('click', onClickCommentMore);
      commentLikeRefElement.removeEventListener('click', likeWrapper);
    };
  }, []);

  /**时间格式化*/
  const timeInfo = useMemo(() => {
    return formatRelativeTime(comment?.createTime || '');
  }, [comment?.createTime]);


  /**评论点赞事件 */
  const handleLikeComment = async () => {
    triggerAnimationLikeIcon(); // 触发动画

    const previousIsLiked = isLiked;
    const previousDisplayLikeCount = displayLikeCount;

    // 乐观更新 UI
    setIsLiked(!previousIsLiked);
    setDisplayLikeCount(previousIsLiked ? previousDisplayLikeCount - 1 : previousDisplayLikeCount + 1);
    // 修改文章数据利于数据传递
    comment.isLiked = !previousIsLiked;
    comment.likeCount = previousIsLiked ? previousDisplayLikeCount - 1 : previousDisplayLikeCount + 1;

    try {
      if (previousIsLiked) {
        await unlikeComment(comment.id);
      } else {
        await likeComment(comment.id, articleId);
      }
    } catch (error) {
      console.error("评论点赞/取消点赞失败", error);
      Toast.show({
        content: previousIsLiked ? '取消点赞失败' : '点赞失败',
        position: 'bottom',
      });
      // API调用失败，回滚 UI 状态
      setIsLiked(previousIsLiked);
      setDisplayLikeCount(previousDisplayLikeCount);
      // 回滚修改的文章数据利于数据传递
      comment.isLiked = previousIsLiked;
      comment.likeCount = previousDisplayLikeCount;
    }
  };

  const handleRef = useRef(handleLikeComment)
  handleRef.current = handleLikeComment;
  const likeWrapper = useRef(() => {
    handleRef.current?.();
  }).current;

  /** 删除评论事件 */
  const handleDeleteComment = async () => {
    if (!isCommentOwner) return;
    if (isDeleting) return;

    // 关闭抽屉
    setShowMoreSheet(false);
    setIsDeleting(true);

    try {
      const { data } = await deleteComment(comment.id);
      if (data) {
        Toast.show({ content: '删除成功', position: 'bottom' });
        onDeleteSuccess?.(comment.id);
      } else {
        Toast.show({ content: '删除失败', position: 'bottom' });
      }
    } catch (error) {
      console.error('删除评论失败', error);
      Toast.show({ content: '删除失败', position: 'bottom' });
    } finally {
      setIsDeleting(false);
    }
  };
  const commentCardRef = useRef<HTMLDivElement>(null);


  return (
    <>
      <div id={`${comment.id}`} className={styles.commentCard}
        ref={commentCardRef}
        onClick={(e) => {
          console.log('点击了评论卡片');
          e.stopPropagation(); // 阻止事件冒泡
          onClickCommentCard();
        }}
      >
        <md-ripple />
        <div className={styles.commentMeta}>
          <div ref={commentUserRef} style={{ display: 'flex', alignItems: 'center', position: 'relative', cursor: 'pointer' }}
          // onClick={(e) => {
          //   e.stopPropagation();
          //   navigate(`/user/${comment.user.id}`);
          // }}
          >
            <md-ripple />
            <div className={styles.commentAvatarBox}>
              <img className={styles.commentAvatar} src={comment.user.image || defaultAvatar} alt="avatar" />
            </div>
            <span className={styles.commentNickname}>{comment.user.nickname || '账号已注销'}</span>
          </div>
          {isAuthor && <span className={styles.authorTag}>楼主</span>}
          <div className={`${styles.commentLike} ${isLiked ? styles.active : ''}`}
            ref={commentLikeRef}
          // onClick={(e) => {
          //   e.stopPropagation()
          //   handleLikeComment()
          // }}
          >
            <md-ripple />
            <svg
              className={getModuleAnimationClassNameLikeIcon(styles.icon, styles.iconAnimate)}
              viewBox="0 0 1024 1024"
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M795.769 342.896c-0.007 0 0.005 0 0 0H685.4c-0.849 0-1.489-0.69-1.262-1.508 4.144-14.865 21.546-84.656 4.471-153.887C668.02 104.026 601.913 64.003 542.469 64c-32.186-0.002-62.412 11.729-82.415 34.647-56.944 65.247-19.396 88.469-52.796 175.756-28.589 74.718-96.736 94.832-115.814 99.091l-5.188 1.037h-93.46c-70.692 0-128 57.308-128 128V816c0 70.692 57.308 128 128 128h511.09c88.992 0 166.321-61.153 186.831-147.751l60.745-256.479c23.799-100.487-52.431-196.874-155.693-196.874zM144.795 816V502.531c0-26.467 21.532-48 48-48h48V864h-48c-26.468 0-48-21.533-48-48z m728.82-294.667l-60.746 256.479C800.851 828.559 756.034 864 703.885 864h-383.09V448.497c38.811-11.046 123.048-45.847 161.181-145.505 18.542-48.459 20.521-83.044 21.966-108.297 1.396-24.407 1.511-26.401 16.385-43.444 3.904-4.473 12.387-7.252 22.139-7.251 24.457 0.001 57.065 16.412 68.472 62.659 9.14 37.052 3.955 76.38-0.277 97.734-5.33 22.173-17.249 50.663-28.257 74.365-9.891 21.296 5.923 45.558 29.402 45.32l116.708-1.184h67.256c24.607 0 47.478 11.072 62.745 30.379 15.267 19.308 20.771 44.115 15.1 68.06z" ></path>
            </svg>
            <span className={styles.commentLikeCount}
            >
              {displayLikeCount > 0 ? displayLikeCount : '赞'}
            </span>
          </div>
          {/* 更多 */}
          <div ref={commentMoreRef}
            className={styles.commentMore}
            // onClick={(e) => {
            //   e.stopPropagation();
            //   if (isCommentOwner) {
            //     setShowMoreSheet(true);
            //   }
            // }}
            style={{ cursor: isCommentOwner ? 'pointer' : 'default', opacity: isCommentOwner ? 1 : 0.4 }}
          >
            <md-ripple />
            <svg className={styles.icon} viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="7158" width="200" height="200"><path d="M512 512m-80 0a80 80 0 1 0 160 0 80 80 0 1 0-160 0Z" p-id="7159"></path><path d="M512 848m-80 0a80 80 0 1 0 160 0 80 80 0 1 0-160 0Z" p-id="7160"></path><path d="M512 176m-80 0a80 80 0 1 0 160 0 80 80 0 1 0-160 0Z" p-id="7161"></path></svg>
          </div>
        </div>
        <div className={styles.commentContent}>
          {/* 如果有 CommentReplyVO.replyToUser 就显示回复信息 */}
          {!isCommentVO(comment) && comment.replyToUser && (
            <span>
              回复 <span className={styles.replyToUser}>{comment.replyToUser.nickname}</span>:
            </span>
          )}
          {comment.content}
        </div>
        <div className={styles.commentInfo}>
          <span className={styles.commentTime}>{timeInfo}</span>
        </div>
        {/* 回复预览区域 */}
        {isCommentVO(comment) && preview && comment.previewReplies && comment.previewReplies.length > 0 && (
          <div className={styles.replyBox}>
            {comment.previewReplies.slice(0, 5).map((reply) => (
              <div key={reply.id} className={styles.replyItem}
                onClick={(e) => {
                  e.stopPropagation();
                  onViewAllReplies?.(comment);
                }}
              >
                <md-ripple />
                <span className={styles.replyNickname}>
                  {`${reply.user.nickname}:`}
                </span>
                <span className={styles.replyText}>{reply.content}</span>
              </div>
            ))}
            {isCommentVO(comment) && comment.replyCount > 5 && (
              <div
                className={styles.viewAllReplies}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isCommentVO(comment)) {
                    onViewAllReplies?.(comment);
                  }
                }}
              >
                <md-ripple />
                查看全部{comment.replyCount}条回复
              </div>
            )}
          </div>
        )}
      </div>

      {/* 更多操作抽屉 */}
      <BottomSheet visible={showMoreSheet} onClose={() => setShowMoreSheet(false)}
        targetRef={commentCardRef}>
        <div className={styles.sheetContent}>
          {isCommentOwner && (
            <div
              className={styles.sheetItem}
              onClick={handleDeleteComment}
              style={{ color: '#ff382a' }}
            >
              <img src={deleteIcon} className={styles.sheetItemIcon} alt="删除" />
              <span>删除评论</span>
            </div>
          )}
        </div>
      </BottomSheet>
    </>
  );
};

export default CommentCard