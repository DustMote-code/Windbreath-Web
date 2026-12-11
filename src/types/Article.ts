import { ChannelSimple } from "./Channel";

/**
 * @description 单篇文章卡片
 */
export type ArticleCommonCard = {
  id: number;
  title: string;
  content: string;
  mediaType: number | null; // 媒体类型：NULL=无；1=图片；2=视频
  mediaUrls: string[] | null; // 媒体URLs
  likeCount: number;
  commentCount: number;
  createTime: string;
};

/**
 * @description 文章列表
 */
export type ArticleHomeCardList = ArticleHomoCard[];

/**
 * @description 单篇文章卡片
 */
export type ArticleHomoCard = ArticleCommonCard & {
  channelCard: {
    id: number;
    channelName: string;
    userCount: number;
    articleCount: number;
    imageUrl: string | null;
  };
  isLiked: boolean;
};

/**
 * @description 新增文章数据接口
 * @param title 标题
 * @param content 内容
 * @param channelId 频道ID
 * @param images 图片
 */
export type ArticleAdd = {
  channelId: number;
  title: string;
  images: File[] | null;
  content: string;
}

export type ArticleDetail = {
  id: number;
  title: string;
  content: string;
  mediaType: number | null; // 媒体类型：NULL=无；1=图片；2=视频
  likeCount: number;
  collectCount: number;
  commentCount: number;
  viewCount: number;
  mediaUrls: string[]; // 媒体URLs
  isLiked: boolean; // 是否点赞
  createTime: string;
  user: {
    id: number;
    nickname: string;
    imageUrl: string | null;
  };
  channel: ChannelSimple;
}

// 用户文章列表类型定义
export type ArticleUserCardList = ArticleUserCard[];

// 用户文章卡片类型定义
export type ArticleUserCard = ArticleCommonCard & {
  channelCard: {
    id: number;
    channelName: string;
  };
  userCard: {
    id: number;
    nickname: string | null;
    imageUrl: string | null;
  };
  lastReplyTime: string;
  isLiked: boolean;
}

export type ArticleDocumentCardList = ArticleDocumentCard[];

/**
 * @description 单篇文章卡片
 */
export type ArticleDocumentCard = ArticleCommonCard & {
  channelCard: {
    id: number;
    channelName: string;
    imageUrl: string | null;
  };
  userCard: {
    id: number;
    nickname: string;
    imageUrl: string | null;
  };
  lastReplyTime: string;
};