import request from "@/utils/request";
import type { ArticleDetail, ArticleDocumentCardList, ArticleHomeCardList, ArticleUserCardList, ResType } from "@/types";

/**
 * 获取文章列表
 * @param pageNumber 页码
 * @returns 文章列表
 */
export const getArticleList = (pageNumber: number): Promise<ResType<ArticleHomeCardList>> => {
  return request.get("/articles/list", { params: { pageNumber } })
}

/**
 * 根据频道ID获取文章列表
 * @param params 参数对象
 * @param params.channelId 频道ID
 * @param params.pageNumber 页码
 * @param params.sort 排序方式
 * @returns 频道文章列表
 */
export const getArticlesByChannelId = ({
  channelId,
  pageNumber,
  sort
}: {
  channelId: number;
  pageNumber: number;
  sort?: string;
}): Promise<ResType<ArticleUserCardList>> => {
  return request.get(`/articles/channel/${channelId}`, { params: { pageNumber, sort } })
}

/**
 * 添加文章
 * @param formData 表单数据
 * @returns 添加结果
 */
export function addArticle(formData: FormData) {
  return request.post("/articles", formData);
}

/**
 * 获取文章详情
 * @param id 文章ID
 * @returns 文章详情
 */
export function getArticleDetail(id: number): Promise<ResType<ArticleDetail>> {
  return request.get(`/articles/${id}`);
}

/**
 * 删除文章
 * @param id 文章ID
 * @returns void
 */
export function deleteArticle(id: number): Promise<void> {
  return request.delete(`/articles/${id}`);
}

// /**
//  * 切换点赞
//  * @param articleId 文章ID
//  * @returns void
//  */
// export function toggleLike(articleId: number): Promise<void> {
//   return request.post(`/articles/${articleId}/toggleLike`);
// }

export function likeArticle(articleId: number): Promise<void> {
  return request.post(`/articles/${articleId}/like`);
}

export function unlikeArticle(articleId: number): Promise<void> {
  return request.delete(`/articles/${articleId}/unlike`);
}
/**
 * 查询文章点赞状态
 * @param articleId 文章ID
 * @returns 是否点赞
 */
export function isArticleLikedByUser(articleId: number): Promise<ResType<boolean>> {
  return request.get(`/articles/${articleId}/likeStatus`);
}

/**
 * 查询当前用户所有点赞的文章列表
 * @param pageNumber 页码，从1开始
 * @returns 用户点赞的文章卡片列表
 */
export function getLikedArticles(pageNumber: number): Promise<ResType<ArticleUserCardList>> {
  return request.get("/articles/likes/list", { params: { pageNumber } });
}

/**
 * 搜索文章
 * @param q 搜索关键词
 * @returns 文章列表
 */
export function searchArticles(keyword: string, pageNumber: number): Promise<ResType<ArticleDocumentCardList>> {
  return request.get(`/articles/search`, { params: { keyword, pageNumber } })
}