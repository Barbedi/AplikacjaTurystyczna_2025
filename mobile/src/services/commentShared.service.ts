import { api } from "../config/api";
import { CommentShared } from "../types";

class CommentSharedService {
  getCommentsBySharedTrailId(sharedTrailId: number) {
    return api.get<CommentShared[]>(`/comment-shared/${sharedTrailId}`);
  }

  addComment(comment: {
    shared_trail_id: number;
    content: string;
    parent_id?: number;
  }) {
    return api.post<CommentShared>("/comment-shared", comment);
  }

  likeComment(commentId: number) {
    return api.post(`/comment-shared/${commentId}/like`);
  }

  unlikeComment(commentId: number) {
    return api.delete(`/comment-shared/${commentId}/like`);
  }

  deleteComment(commentId: number) {
    return api.delete(`/comment-shared/${commentId}`);
  }
}

export default new CommentSharedService();
