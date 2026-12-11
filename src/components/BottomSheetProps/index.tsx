import React, { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import styles from './index.module.scss';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** 自定义弹层盒子的内联样式 */
  style?: React.CSSProperties;
  /** 自定义弹层盒子的类名 */
  className?: string;
  /** 目标容器 ref，用于获取位置和尺寸（渲染到 body 后通过它替代 parentElement） */
  targetRef?: React.RefObject<HTMLElement | null>;
}

const BottomSheet: React.FC<BottomSheetProps> = ({ visible, onClose, children, style, className, targetRef }) => {
  // 背景滚动锁定：只在 body 本来就有滚动条时才补偿宽度，避免闪烁
  useEffect(() => {
    const body = document.body;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;

    if (visible) {
      // body.scrollHeight = 文档总高度, window.innerHeight = 视口高度
      // 前者 > 后者 → 有滚动条; 否则没有
      const hasScrollBar = document.documentElement.scrollHeight > window.innerHeight;

      if (hasScrollBar) {
        // 有滚动条 → 计算滚动条宽度并补偿 padding
        const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
        body.style.overflow = 'hidden';
        body.style.paddingRight = `${scrollBarWidth}px`;
      } else {
        // 本来就没滚动条 → 直接 hidden，不会有任何闪烁
        body.style.overflow = 'hidden';
      }
    }

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
    };
  }, [visible]);
  const sheetWrapRef = useRef<HTMLDivElement>(null);

  // 动态同步弹层的位置和尺寸到目标容器（渲染到 body 后用 targetRef 替代 parentElement）
  const syncMaskPosition = useCallback(() => {
    const sheetWrap = sheetWrapRef.current;
    if (!sheetWrap) return;

    const target = targetRef?.current;
    if (target) {
      const rect = target.getBoundingClientRect();
      sheetWrap.style.left = `${rect.left}px`;
      sheetWrap.style.width = `${rect.width}px`;
    }
  }, [targetRef]);

  // visible 变化 & 窗口变化时同步位置
  useEffect(() => {
    if (visible) {
      syncMaskPosition();
      window.addEventListener('resize', syncMaskPosition);
      window.addEventListener('scroll', syncMaskPosition, true);
    }
    return () => {
      window.removeEventListener('resize', syncMaskPosition);
      window.removeEventListener('scroll', syncMaskPosition, true);
    };
  }, [visible, syncMaskPosition]);

  const portalContent = (
    <>
      {/* 遮罩 */}
      <div
        className={clsx(styles.bottomSheetOverlay, { [styles.show]: visible })}
        onClick={onClose}
      />
      {/* 弹层盒子 */}
      <div
        className={clsx(styles.bottomSheetWrap, { [styles.show]: visible }, className)}
        style={style}
        ref={sheetWrapRef}
        onClick={(e) => e.stopPropagation()} // 内部点击不关闭
      >
        {/* 顶部把手 */}
        <div className={styles.sheetHandle} />
        <div className={styles.sheetContent}>{children}</div>
      </div>
    </>
  );

  return createPortal(portalContent, document.body);
};

export default BottomSheet;