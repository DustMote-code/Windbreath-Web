import request from "@/utils/request";
import type { ChannelSimpleList, Channel } from "@/types/Channel";
import { ResType } from "@/types";

export function fetchChannelList(): Promise<ResType<ChannelSimpleList>> {
  return request.get("/channels/simple/list");
}

export function fetchChannelById(id: number): Promise<ResType<Channel>> {
  return request.get(`/channels/${id}`);
}

export function createChannel(formData: FormData): Promise<ResType<Channel>> {
  return request.post("/channels/create", formData);
}