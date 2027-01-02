import { api } from "../config/api";
import { Group, GroupListItem, RoutePoint, RouteType } from "../types";

const groupsService = {
  getAll: () => api.get<GroupListItem[]>("/groups"),
  get: (id: number, messages: number) =>
    api.get<Group>(`/groups/${id}`, { params: { messages } }),
  create: (name: string) => api.post<{ id: number }>("/groups", { name }),
  join: (code: string) => api.post<{ id: number }>("/groups/join", { code }),
  remove: (id: number) => api.delete(`/groups/${id}`),
  removeMember: (id: number, userId: number) =>
    api.delete(`/groups/${id}/members/${userId}`),

  saveRoute: (
    id: number,
    route: { points: RoutePoint[]; route_type: RouteType; version: number },
  ) => api.put(`/groups/${id}/route`, route),

  addMessage: (id: number, content: string) =>
    api.post(`/groups/${id}/messages`, { content }),
  removeMessage: (id: number, messageId: number) =>
    api.delete(`/groups/${id}/messages/${messageId}`),
  markRead: (id: number, messageId: number) =>
    api.post(`/groups/${id}/read`, { message_id: messageId }),

  addTask: (id: number, content: string) =>
    api.post(`/groups/${id}/tasks`, { content }),
  setTaskDone: (id: number, taskId: number, done: boolean) =>
    api.patch(`/groups/${id}/tasks/${taskId}`, { done }),
  removeTask: (id: number, taskId: number) =>
    api.delete(`/groups/${id}/tasks/${taskId}`),
};

export default groupsService;
