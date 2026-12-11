import type { AxiosError, AxiosResponse } from 'axios';
import type { ResType } from '@/types/Api';
import { Modal, Toast } from 'antd-mobile';
import { isErrorMessageResponseType, isfieldErrorsResponseType } from './typeGuards';

/**
 * 响应拦截器配置
 */
export const responseInterceptors = {

  // 响应成功拦截器
  onFulfilled: function <T>(response: AxiosResponse<ResType<T>>): Promise<ResType<T> | AxiosResponse<ResType<T>>> {
    // 检查是否需要跳过拦截器
    if (response.config.skipInterceptor) {
      return Promise.resolve(response);
    }
    return Promise.resolve(response.data);
  },

  // 响应错误拦截器
  onRejected: (error: AxiosError<ResType<unknown>>): Promise<ResType<unknown>> => {
    console.log("响应错误拦截器");
    console.log(error.status);
    if (error.status === 401) {
      const hasToken = !!localStorage.getItem('token');
      Modal.show({
        title: hasToken ? '登录过期，请重新登录' : '请登录',
        showCloseButton: true,
        actions: [
          {
            key: 'login',
            text: '登录',
            primary: true,
          },],
        onAction: (action) => {
          if (action.key === 'login') {
            window.location.href = '/login';
          }
        },
      })
      // 未授权，清除token并跳转到登录页
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      // 可以在这里添加路由跳转逻辑
      // window.location.href = '/login';
    }

    // 对响应错误做点什么
    if (error.response) {
      const { status, data } = error.response;
      switch (status) {
        case 400:
          if (isfieldErrorsResponseType(data)) {
            const message = data.message;
            Toast.show({ icon: 'fail', content: message, });
          }
          if (isErrorMessageResponseType(data)) {
            const message = data.message;
            Toast.show({ icon: 'fail', content: message, });
          }
          break;
        case 403:
          console.error('没有权限访问该资源');
          break;
        case 404:
          console.error('请求的资源不存在');
          break;
        case 500:
          console.error('服务器内部错误');
          Toast.show({ icon: 'fail', content: error.response.data.message || '服务器内部错误', });
          break;
        default:
          console.error(`请求失败: ${(data as Record<string, unknown>)?.message as string || error.message}`);
      }
    } else if (error.request) {
      Toast.show({ icon: 'fail', content: '网络错误，请检查网络连接', });
    } else {
      console.error('请求配置错误:', error.message);
    }
    return Promise.reject(error.response);
  }
};