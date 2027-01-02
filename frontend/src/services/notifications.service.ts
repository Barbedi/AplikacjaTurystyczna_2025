import http from "../http-common";

const notificationsService = {
  getNotifications: () => http.get("/notifications"),

  markSeen: () => http.post("/notifications/seen"),
};

export default notificationsService;
