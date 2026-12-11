import 'react';
import type { MdTextButton } from '@material/web/button/text-button.js';
import type { MdRipple } from '@material/web/ripple/ripple.js';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'md-text-button': React.DetailedHTMLProps<
        // 基础：通用 HTML 属性 + React合成事件
        React.ButtonHTMLAttributes<MdTextButton>,
        // ref 拿到的 DOM 实例类型，就是 material-web 导出的 MdTextButton
        MdTextButton
      >
      & {
        // ========== 追加 md-text-button 专属属性（来自material web文档） ==========
        disabled?: boolean;
        href?: string;
        target?: string;
        type?: 'button' | 'submit' | 'reset';
        value?: string;
        name?: string;
        trailingIcon?: boolean;
        hasIcon?: boolean;
      };

      'md-ripple': React.DetailedHTMLProps<
        React.HTMLAttributes<MdRipple>,
        MdRipple
      >
      & {
        // ========== 追加 md-ripple 专属属性 ==========
        disabled?: boolean;
        htmlFor?: string;
        control?: HTMLElement | null;
      };
    }
  }
}