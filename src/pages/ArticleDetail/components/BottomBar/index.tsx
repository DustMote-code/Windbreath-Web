// src/pages/ArticleDetail/components/BottomBar/index.tsx
import React, { useState, useRef, useEffect } from 'react';
import styles from './styles.module.scss';
import { Toast } from 'antd-mobile';
import { postComment, postReply } from '@/apis/commentApi';
import clsx from 'clsx';
import { CommentReplyVO, CommentVO } from '@/types';
import { useSelector } from 'react-redux';
import store from '@/store';
import { autoResizeTextarea } from '@/utils';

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
  onClose
}) => {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  // 关闭过渡态：overlay 视觉消失但仍拦截事件 350ms，等 click 事件过完再彻底隐藏
  const [closing, setClosing] = useState(false);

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

  const overlayRef = useRef<HTMLDivElement>(null);
  // 阻止蒙层 touchmove 的默认滚动行为
  useEffect(() => {
    if (isInputActive && overlayRef.current) {
      const handleTouchMove = (e: TouchEvent) => {
        e.preventDefault();
      };
      overlayRef.current.addEventListener('touchmove', handleTouchMove, { passive: false });
      const currentOverlay = overlayRef.current;
      return () => {
        currentOverlay.removeEventListener('touchmove', handleTouchMove);
      };
    }
  }, [isInputActive]);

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
      {/* <div className={styles.placeholder}></div> */}
      {/* 移除条件渲染，转为控制显隐 */}
      {/* 问题的核心：事件的“时间差”
          遇到的问题，无论你把它称作“点击穿透”还是“触摸穿透”，其根源都是一个时间差：
          当你触摸屏幕时，浏览器会依次触发一系列事件：touchstart -> touchmove -> touchend -> click。
          click 事件有一个约 300 毫秒的延迟。
          如果你的蒙层在 touchend 事件发生后立即移除，那么当 click 事件到达时，蒙层已经不在了。
          于是，这个 click 事件就会穿透到蒙层原来所在的位置，触发下面的元素。 
      */}
      {/* {isInputActive && ( */}
      {/* 独立的遮罩层，点击它本身即可关闭 */}
      {/* 阻止冒泡，防止点击输入框时事件冒泡到此并关闭 */}
      <div
        className={clsx(styles.overlay, {
          [styles.active]: isInputActive && !closing,
          [styles.closing]: closing,
        })}
        ref={overlayRef}
        // 移动端：touchend 触发后立即关闭 bottomBar 输入模式，
        // 但 overlay 进入 closing 态（透明 + 仍拦截事件 350ms），防止 click 穿透
        onTouchEnd={(e) => {
          e.stopPropagation();
          onClose?.();
          setClosing(true);
          setTimeout(() => setClosing(false), 350);
        }}
        // PC 端鼠标点击：直接关闭（没有 touch 事件序列，click 就是最终事件）
        // 兜底移动端 300ms 后到达的 click：此时 closing 态仍拦截着，onClick 再次触发也无害
        onClick={(e) => {
          e.stopPropagation();
          onClose?.();
        }}
      ></div>

      <div className={clsx(styles.bottomBar, { [styles.active]: isInputActive })}
        ref={bottomBarRef}
        data-drag-exclude="true"
      >
        {/* 回复对象 */}
        {(replyTarget || CommentTarget) && isInputActive && (
          <div className={styles.replyPreview}>
            <span className={styles.replyPreviewText}>
              {`回复 ${(replyTarget || CommentTarget)?.user?.nickname}: ${(replyTarget || CommentTarget)?.content}`}
            </span>
          </div>
        )}
        {!isInputActive ? (
          <div className={styles.inputPlaceholder} onClick={() => { onInputActiveChange(true); }}>
            <span className={styles.placeholderText}>发布你的回复</span>
          </div>
        ) : (
          <div className={styles.activeInputContainer}>

            <textarea
              ref={textareaRef}
              className={styles.textarea}
              placeholder="发布你的回复"
              value={value}
              onChange={(e) => {
                autoResizeTextarea(e.target, 1, 250);
                setValue(e.target.value)
              }}
              disabled={loading}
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