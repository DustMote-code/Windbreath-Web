import request from '@/utils/request'
import type {
  CommentVO,
  CommentReplyVO,
  CommentPostDTO,
  ReplyPostDTO,
  CommentQueryParams,
  ReplyQueryParams
} from '@/types/Comment'
import { ResType } from '@/types'

/**
 * 获取一级评论列表（附带前5条回复预览）
 */
export async function fetchTopLevelComments(params: CommentQueryParams): Promise<ResType<CommentVO[]>> {
  return request.get('/comment/list', { params })
}

/**
 * 获取某条评论的所有回复（二级评论）
 */
export async function fetchCommentReplies(params: ReplyQueryParams): Promise<ResType<CommentReplyVO[]>> {
  return request.get('/comment/replies', { params })
}

/**
 * 发布一级评论
 */
export async function postComment(data: CommentPostDTO): Promise<ResType<number>> {
  return request.post('/comment/add', data)
}

/**
 * 回复某条评论（二级评论）
 */
export async function postReply(data: ReplyPostDTO): Promise<ResType<number>> {
  return request.post('/comment/reply', data)
}

/**
 * 点赞评论
 */
export async function likeComment(commentId: number, articleId: number): Promise<void> {
  return request.post(`/comment/${commentId}/like`, null, {
    params: { articleId }
  })
}

/**
 * 取消点赞评论
 */
export async function unlikeComment(commentId: number): Promise<void> {
  return request.delete(`/comment/${commentId}/unlike`)
}

/**
 * 根据评论ID删除评论
 */
export async function deleteComment(commentId: number): Promise<ResType<boolean>> {
  return request.delete(`/comment/${commentId}`)
}

// 可选：统一导出
export const commentApi = {
  fetchTopLevelComments,
  fetchCommentReplies,
  postComment,
  postReply,
  likeComment,
  unlikeComment,
  deleteComment
}