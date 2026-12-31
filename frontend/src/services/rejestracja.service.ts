import type { NewUser } from "../assets/Data";
import http from "../http-common";

class RejestracjaService {
  create = (data: NewUser) => {
    return http.post("/register", data);
  };
}

export default new RejestracjaService();
