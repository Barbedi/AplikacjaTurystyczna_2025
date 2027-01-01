import { api } from "../config/api";

export const TrackingService = {
  createRoute: async (userId: number, name: string) => {
    console.log(`[TrackingService] createRoute: POST /tracking`, {
      user_id: userId,
      name,
    });
    const res = await api.post("/tracking", { user_id: userId, name });
    return res.data.route_id;
  },

  sendPoints: async (routeId: number, points: any[]) => {
    console.log(
      `[TrackingService] sendPoints: POST /tracking/${routeId}/points`,
      { count: points.length }
    );
    await api.post(`/tracking/${routeId}/points`, { points });
  },

  finishRoute: async (routeId: number) => {
    const res = await api.post(`/tracking/${routeId}/finish`);
    return res.data;
  },

  deleteRoute: async (routeId: number) => {
    await api.delete(`/gps/${routeId}`);
  },

  updateRoute: async (routeId: number, data: { name: string }) => {
    console.log(`[TrackingService] updateRoute: PUT /tracking/${routeId}`, data);
    await api.put(`/tracking/${routeId}`, data);
  },
};
