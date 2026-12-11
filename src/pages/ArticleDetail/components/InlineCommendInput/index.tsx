// src/pages/ArticleDetail/components/BottomBar/index.tsx
import React, { useState, useRef, useEffect } from 'react';
import styles from './styles.module.scss';
import { Toast } from 'antd-mobile';
import { postComment, postReply } from '@/apis/commentApi';
import clsx from 'clsx';
import { CommentReplyVO, CommentVO } from '@/types';
import { useSelector } from 'react-redux';
import store from '@/store';

interface Props {
  articleId?: number;
  onSendSuccess?: (comment: CommentVO) => void;
  onReplySendSuccess?: (reply: CommentReplyVO) => void;
  CommentTarget: CommentVO | null;
  replyTarget?: CommentReplyVO | null;
  isInputActive?: boolean;
  onInputActiveChange: (active: boolean) => void;
  onClose?: () => void;
}

const BottomBar: React.FC<Props> = ({
  articleId,
  onSendSuccess,
  onReplySendSuccess,
  CommentTarget,
  replyTarget,
  isInputActive,
  onInputActiveChange,
}) => {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);

  // 从Redux获取用户信息
  const userInfo = useSelector((state: ReturnType<typeof store.getState>) => state.user.userInfo);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // 当输入框激活时，自动获取焦点
    if (isInputActive) {
      textareaRef.current?.focus();
    }
  }, [isInputActive]);

  const handleSend = async () => {
    if (!articleId) return;
    const content = value.trim();
    if (!content) return Toast.show('评论内容不能为空');
    setLoading(true);
    // 回复一级评论
    try {
      // let commentId = 0; // 声明变量以便在作用域外使用
      if (CommentTarget) {
        const { data: commentId } = await postReply({
          articleId,
          parentId: CommentTarget.id,
          content: content,
          replyToUserId: replyTarget?.user?.id,
        });
        Toast.show('回复发送成功');
        // 如果发送成功，乐观更新UI
        if (commentId) {
          onReplySendSuccess?.({
            id: commentId,
            user: userInfo,
            replyToUser: replyTarget?.user,
            content,
            createTime: new Date().toISOString(),
            likeCount: 0,
            isLiked: false,
          });
        }
      }

      // 发布一级评论
      if (!CommentTarget) {
        const { data: commentId } = await postComment({ articleId, content });
        Toast.show('评论发送成功');
        Toast.show(`异步代码成功，获取到的commentId为：${commentId}`);
        if (commentId) {
          onSendSuccess?.({
            id: commentId,
            user: userInfo,
            content,
            createTime: new Date().toISOString(),
            likeCount: 0,
            isLiked: false,
            replyCount: 0,
          });
        }
      }
      setValue('');

    } catch (err) {
      console.log(err);
      Toast.show('发送失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };


  const bottomBarRef = useRef<HTMLDivElement>(null);
  // 默认阻止.bottomBar的touchMove默认行为
  useEffect(() => {
    // 控制台打印查看bottomBarRef是否存在
    console.log('bottomBarRef:', bottomBarRef.current);
    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
    };
    if (bottomBarRef.current) {
      bottomBarRef.current.addEventListener('touchmove', handleTouchMove, { passive: false });
    }
    // 将bottomBarRef.current保存到变量中
    const currentBottomBar = bottomBarRef.current;
    return () => {
      if (currentBottomBar) {
        currentBottomBar.removeEventListener('touchmove', handleTouchMove);
      }
    }
  }, [])

  return (
    <>
      {/* 占位 */}
      <div className={styles.placeholder}></div>
      <div className={clsx(styles.bottomBar, { [styles.active]: isInputActive })}
        ref={bottomBarRef}
        data-drag-exclude="true"
      >
        {!isInputActive ? (
          <div className={styles.inputPlaceholder} onClick={() => { onInputActiveChange(true); }}>
            <span className={styles.placeholderText}>发一条友善的评论</span>
          </div>
        ) : (
          <div className={styles.activeInputContainer}>
            {/* 回复对象 */}
            {(replyTarget || CommentTarget) && isInputActive && (
              <div className={styles.replyPreview}>
                <span className={styles.replyPreviewText}>
                  {`回复 ${(replyTarget || CommentTarget)?.user?.nickname}: ${(replyTarget || CommentTarget)?.content}`}
                </span>
              </div>
            )}
            <textarea
              ref={textareaRef}
              className={styles.textarea}
              placeholder="发一条友善的评论"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={loading}
              rows={2}
            />
            <button className={styles.sendBtn} onClick={handleSend} disabled={loading}>
              {loading ? '发送中...' : '发送'}
            </button>
          </div>
        )}
      </div >
    </>
  );
};

export default BottomBar;