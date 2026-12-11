import { ArticleUserCardList, ResType } from "@/types";
import type { LoginParams, RegisterParams, UserHome, UserProfile, LoginResponse } from "@/types/User";
import request from "@/utils/request";

/**
 * 登录
 * @param params 登录参数
 * @returns 登录信息
 */
export function login(params: LoginParams): Promise<LoginResponse> {
  return request.post("/user/login", params);
}

/**
 * 注册
 * @param params 注册参数
 * @returns 注册结果
 */
export function register(params: RegisterParams) {
  return request.post("/user/register", params);
}
/**
 * 验证注册验证码
 * @param params 注册参数
 * @param code 验证码
 * @returns 验证结果
 */
export function verifyRegisterCode(params: RegisterParams, code: string): Promise<void> {
  return request.post("/user/verifyRegisterCode", params, { params: { code } });
}


/**
 * 获取用户个人资料
 */
export function getUserProfile(): Promise<ResType<UserProfile>> {
  return request.get<unknown, ResType<UserProfile>>("/user/profile");
}

/**
 * 获取指定用户主页信息
 * @param userId 用户ID
 * @returns 用户主页信息
 */
export function getUserHome(userId: number): Promise<ResType<UserHome>> {
  return request.get(`/user/${userId}/home`);
}

/**
 * 获取指定用户的文章列表
 * @param userId 用户ID
 * @param pageNumber 页码
 * @returns 用户的文章列表
 */
export function getUserArticles(userId: number, pageNumber: number): Promise<ResType<ArticleUserCardList>> {
  return request.get(`/articles/user/${userId}`, {
    params: { pageNumber }
  });
}

/**
 * 退出登录
 */
export function logout(): Promise<void> {
  return request.post("/user/logout");
}