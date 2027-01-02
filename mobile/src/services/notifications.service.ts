import { api } from "../config/api";
import { Notifications } from "../types";

const notificationsService = {
  getNotifications: () => api.get<Notifications>("/notifications"),

  markSeen: () => api.post("/notifications/seen"),
};

export default notificationsService;
