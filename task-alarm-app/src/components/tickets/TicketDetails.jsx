import { useState, useEffect, useRef, useCallback } from "react";
import { getComments, addComment, deleteComment } from "../../api/commentApi";
import { FaUser, FaCalendar, FaPaperPlane, FaTrash } from "react-icons/fa";
import { Card, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

function TicketDetails({ ticket, onClose, onEdit }) {
  if (!ticket) return null;

  return (
    <TicketDetailsInner ticket={ticket} onClose={onClose} onEdit={onEdit} />
  );
}

function TicketDetailsInner({ ticket, onClose, onEdit }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loadingComments, setLoadingComments] = useState(true);
  const [sending, setSending] = useState(false);
  const commentsEndRef = useRef(null);

  const currentUser = JSON.parse(localStorage.getItem("crm_currentUser") || "{}");

  const fetchComments = useCallback(async () => {
    setLoadingComments(true);
    try {
      const { data } = await getComments(ticket._id);
      setComments(data.comments || []);
    } catch (error) {
      console.error("Failed to fetch comments:", error);
    } finally {
      setLoadingComments(false);
    }
  }, [ticket._id]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSending(true);
    try {
      const { data } = await addComment(ticket._id, newComment.trim());
      setComments((prev) => [...prev, data.comment]);
      setNewComment("");
      setTimeout(() => commentsEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add comment");
    } finally {
      setSending(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete comment");
    }
  };

  const priorityVariant = {
    Low: "secondary",
    Medium: "info",
    High: "warning",
    Critical: "destructive",
  };

  const statusVariant = {
    "To Do": "secondary",
    "In Progress": "info",
    "In Review": "warning",
    "Done": "success",
  };

  const typeVariant = {
    Bug: "destructive",
    Feature: "info",
    Task: "secondary",
    Improvement: "success",
  };

  const fields = [
    ["Status", ticket.status, statusVariant[ticket.status]],
    ["Priority", ticket.priority, priorityVariant[ticket.priority]],
    ["Type", ticket.type, typeVariant[ticket.type]],
    ["Reporter", ticket.reporter?.name || "Unknown", null],
    ["Assignee", ticket.assignee?.name || "Unassigned", null],
    ["Due Date", ticket.dueDate ? new Date(ticket.dueDate).toLocaleDateString() : "Not set", null],
    ["Created", new Date(ticket.createdAt).toLocaleString(), null],
    ["Updated", new Date(ticket.updatedAt).toLocaleString(), null],
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] flex flex-col shadow-card-hover border-border">
        <CardHeader className="shrink-0 border-b border-border">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Badge variant={typeVariant[ticket.type]}>{ticket.type}</Badge>
                <Badge variant={priorityVariant[ticket.priority]}>{ticket.priority}</Badge>
                <Badge variant={statusVariant[ticket.status]}>{ticket.status}</Badge>
              </div>
              <CardTitle className="text-lg font-bold text-foreground truncate">{ticket.title}</CardTitle>
              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <FaUser className="text-[10px]" />
                  Reporter: <strong className="text-foreground">{ticket.reporter?.name || "Unknown"}</strong>
                </span>
                <span className="flex items-center gap-1">
                  <FaUser className="text-[10px]" />
                  Assignee: <strong className="text-foreground">{ticket.assignee?.name || "Unassigned"}</strong>
                </span>
                {ticket.dueDate && (
                  <span className="flex items-center gap-1">
                    <FaCalendar className="text-[10px]" />
                    {new Date(ticket.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={() => onEdit(ticket)}>
                Edit
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        </CardHeader>

        <div className="flex-1 overflow-y-auto p-5">
          {ticket.description && (
            <div className="mb-5">
              <h3 className="text-sm font-semibold text-foreground mb-2">Description</h3>
              <p className="text-sm text-muted-foreground bg-gray-50 rounded-lg p-4 whitespace-pre-wrap border border-border">{ticket.description}</p>
            </div>
          )}

          {ticket.labels && ticket.labels.length > 0 && (
            <div className="mb-5">
              <h3 className="text-sm font-semibold text-foreground mb-2">Labels</h3>
              <div className="flex flex-wrap gap-2">
                {ticket.labels.map((label, i) => (
                  <Badge key={i} variant="info">{label}</Badge>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-6">
            {fields.map(([label, value, variant]) => (
              <div key={label} className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground text-xs">{label}</span>
                {variant !== null ? (
                  <Badge variant={variant}>{value}</Badge>
                ) : (
                  <span className="font-medium text-xs text-foreground">{value}</span>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">
              Comments ({comments.length})
            </h3>

            {loadingComments ? (
              <p className="text-xs text-muted-foreground py-4 text-center">Loading comments...</p>
            ) : (
              <div className="space-y-3 mb-4 max-h-[250px] overflow-y-auto">
                {comments.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No comments yet. Be the first to comment.</p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment._id} className="bg-gray-50 rounded-lg p-3 group border border-border hover:shadow-card transition-all">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-[10px] font-bold text-white">
                            {comment.author?.name?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <span className="text-xs font-semibold text-foreground">{comment.author?.name || "Unknown"}</span>
                          <span className="text-[10px] text-muted-foreground">{new Date(comment.createdAt).toLocaleString()}</span>
                        </div>
                        {(comment.author?._id === currentUser._id || ["admin", "cto", "marketing_manager"].includes(currentUser.role)) && (
                          <button onClick={() => handleDeleteComment(comment._id)} className="opacity-0 group-hover:opacity-100 text-danger hover:text-red-700 transition-all">
                            <FaTrash className="text-[10px]" />
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap pl-8">{comment.text}</p>
                    </div>
                  ))
                )}
                <div ref={commentsEndRef} />
              </div>
            )}

            <form onSubmit={handleAddComment} className="flex gap-2">
              <Input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                disabled={sending}
                className="flex-1"
              />
              <Button
                type="submit"
                disabled={sending || !newComment.trim()}
                size="icon"
              >
                <FaPaperPlane className="text-xs" />
              </Button>
            </form>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default TicketDetails;
