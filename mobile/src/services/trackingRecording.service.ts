import { api } from "@/src/config/api";

class TrackingRecordingService {

  // Pobiera wszystkie nagrania użytkownika
  getRoutesByUser = (userId: number) => {
    return api.get(`/gps/user/${userId}`);
  };

  // Pobiera pełną trasę z punktami
  getRouteById = (routeId: number) => {
    return api.get(`/gps/${routeId}`);
  };

}

export default new TrackingRecordingService();
