import { api } from "@/src/config/api";

class UserPeaksService {
  /** Bez limitu backend oddaje tylko 12 szczytów. */
  getUserPeaks = (userId: number) => {
    return api.get(`/peaks/users/${userId}`, { params: { limit: 200 } });
  };
  addPeakUsers = (
    peakId: number,
    userId: number,
    description: string,
    photo_url: string,
  ) => {
    return api.post(`/peaks/${peakId}/users`, {
      user_id: userId,
      description,
      photo_url,
    });
  };
  getUserPeakById = (userId: number, peakId: number) => {
    return api.get(`/peaks/${peakId}/users/${userId}`);
  };
  updateUserPeakPhoto = async (
    userId: number,
    peakId: number,
    photoUrl: string,
  ) => {
    return api.patch(`/user-peaks/${userId}/${peakId}/photo`, {
      photoUrl,
    });
  };

  updateUserPeakVerification = async (
    userId: number,
    peakId: number,
    verified: boolean,
    distanceFromPeak?: number,
  ) => {
    return api.patch(`/user-peaks/${userId}/${peakId}/verification`, {
      verified,
      distance_from_peak: distanceFromPeak,
    });
  };
}

export default new UserPeaksService();
