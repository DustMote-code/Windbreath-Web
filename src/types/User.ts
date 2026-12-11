export type LoginParams = {
  email: string;
  password: string;
}

export type LoginInfo = {
  id: number;
  nickname: string;
  email: string;
  token: string;
}

export type RegisterParams = {
  email: string;
  password: string;
}

export type UserProfile = {
  image: string; // 头像链接
  nickname: string; // 昵称
  followCount: number; // 用户关注量
  fansCount: number; // 粉丝数量
  articleSendCount: number; // 文章发送量
  commentSendCount: number; // 评论发送量
  channelFollowCount: number; // 频道关注量
}

// 用户主页信息类型定义
export type UserHome = {
  image: string;
  nickname: string;
  followCount: number;
  fansCount: number;
  articleSendCount: number;
  commentSendCount: number;
  channelFollowCount: number;
  likeCount: number;
  introduction: string;
  createTime: string;
}

/** 已登录会话信息 */
export type LoggedInSessionVO = {
  /** Redis session key */
  sessionKey: string;
  /** 登录 IP */
  ip: string;
  /** IP 属地 */
  ipRegion: string;
  /** 操作系统 */
  os: string;
  /** 浏览器 */
  browser: string;
  /** 最后刷新时间（秒级时间戳） */
  lastRefreshTime: number;
}

/** 会话数量达到上限时返回 */
export type SessionLimitVO = {
  /** 当前已登录的 session 列表 */
  sessions: LoggedInSessionVO[];
  /** 临时处理令牌（短时效，用于调用下线接口） */
  tempToken: string;
  /** 临时令牌剩余有效期（秒），前端可据此做倒计时 */
  tempTokenExpireSeconds: number;
  /** 最大允许设备数 */
  maxSessions: number;
}

import type { ResType } from './Api';

/** 登录成功：code = 200，data 为 LoginInfo */
export type LoginSuccessRes = ResType<LoginInfo> & { code: 200 };

/** 会话超限：code 锁定为后端实际返回值，data 为 SessionLimitVO */
export type SessionLimitRes = ResType<SessionLimitVO> & { code: 1001 };

/** login 接口的联合响应类型，靠 code 字段自动收窄 */
export type LoginResponse = LoginSuccessRes | SessionLimitRes;