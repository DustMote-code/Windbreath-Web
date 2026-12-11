import styles from './index.module.scss';
import { useEffect, useRef } from "react";
import '@material/web/ripple/ripple.js';
const MyMdRipple = () => {
  const rippleRef = useRef<HTMLElementTagNameMap['md-ripple']>(null);
  const injectedRef = useRef(false);
  useEffect(() => {
    // 这里用 ref.current 或者 querySelector 都可以
    const ripple = rippleRef.current;
    if (!ripple?.shadowRoot || injectedRef.current) return;
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      .surface::before {
        transition: opacity 100ms linear, background-color 100ms linear !important;
      }
    `);
    ripple.shadowRoot.adoptedStyleSheets = [...ripple.shadowRoot.adoptedStyleSheets, sheet];
    injectedRef.current = true;
  }, []);
  return (
    <md-ripple ref={rippleRef} className={styles.ripple} />
  );
}

export default MyMdRipple;