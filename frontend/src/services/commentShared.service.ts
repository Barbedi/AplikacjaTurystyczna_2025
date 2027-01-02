import httpCommon from "../http-common";
import { CommentShared } from "../assets/Data";

class CommentSharedService {
  getCommentsBySharedTrailId(sharedTrailId: number) {
    return httpCommon.get<CommentShared[]>(`/comment-shared/${sharedTrailId}`);
  }

  addComment(comment: {
    shared_trail_id: number;
    content: string;
    parent_id?: number;
  }) {
    return httpCommon.post<CommentShared>("/comment-shared", comment);
  }

  likeComment(commentId: number) {
    return httpCommon.post(`/comment-shared/${commentId}/like`);
  }

  unlikeComment(commentId: number) {
    return httpCommon.delete(`/comment-shared/${commentId}/like`);
  }

  deleteComment(commentId: number) {
    return httpCommon.delete(`/comment-shared/${commentId}`);
  }
}

export default new CommentSharedService();
