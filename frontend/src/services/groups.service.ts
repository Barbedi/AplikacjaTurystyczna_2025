import { RoutePoint, RouteType } from "../assets/Data";
import http from "../http-common";

const groupsService = {
  getAll: () => http.get("/groups"),
  get: (id: number, messages: number) =>
    http.get(`/groups/${id}`, { params: { messages } }),
  create: (name: string) => http.post<{ id: number }>("/groups", { name }),
  join: (code: string) => http.post<{ id: number }>("/groups/join", { code }),
  remove: (id: number) => http.delete(`/groups/${id}`),
  removeMember: (id: number, userId: number) =>
    http.delete(`/groups/${id}/members/${userId}`),

  saveRoute: (
    id: number,
    route: { points: RoutePoint[]; route_type: RouteType; version: number },
  ) => http.put(`/groups/${id}/route`, route),

  addMessage: (id: number, content: string) =>
    http.post(`/groups/${id}/messages`, { content }),
  removeMessage: (id: number, messageId: number) =>
    http.delete(`/groups/${id}/messages/${messageId}`),
  markRead: (id: number, messageId: number) =>
    http.post(`/groups/${id}/read`, { message_id: messageId }),

  addTask: (id: number, content: string) =>
    http.post(`/groups/${id}/tasks`, { content }),
  setTaskDone: (id: number, taskId: number, done: boolean) =>
    http.patch(`/groups/${id}/tasks/${taskId}`, { done }),
  removeTask: (id: number, taskId: number) =>
    http.delete(`/groups/${id}/tasks/${taskId}`),
};

export default groupsService;
