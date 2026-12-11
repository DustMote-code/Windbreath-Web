/**
 * 立即执行节流（冷却锁）：点击立刻执行，delay毫秒内再次点击直接丢弃，不会补发
 * @param fn 要节流的函数
 * @param delay 冷却时间 ms
 * @returns 节流后的函数，附带cancel取消方法
 */
// TODO
export function throttleClick<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
){
  let locked = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const handler = function (...args: Parameters<T>) {
    if (locked) return;
    fn(...args);
    locked = true;
    timer = setTimeout(() => {
      locked = false;
    }, delay);
  };

  handler.cancel = () => {
    if (timer) {
      clearTimeout(timer);
    }
    timer = null;
    locked = false;
  };

  return handler;
}
