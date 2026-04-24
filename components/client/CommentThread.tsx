"use client";

import { useEffect, useState } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { CommentNode, ForumThread } from "@/lib/types";

type CommentThreadProps = {
  thread: ForumThread;
  matchId?: string;
  articleId?: string;
};

type ThreadPayload = {
  thread?: ForumThread | null;
  persisted?: boolean;
  reason?: string;
  error?: string;
};

function buildThreadQuery(matchId?: string, teamId?: string, articleId?: string) {
  const params = new URLSearchParams();

  if (matchId) {
    params.set("matchId", matchId);
  }

  if (teamId) {
    params.set("teamId", teamId);
  }

  if (articleId) {
    params.set("articleId", articleId);
  }

  return params.toString();
}

async function fetchThread(matchId?: string, teamId?: string, articleId?: string) {
  const query = buildThreadQuery(matchId, teamId, articleId);

  if (!query) {
    return null;
  }

  const response = await fetch(`/api/forum/threads?${query}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as ThreadPayload;
  return payload.thread ?? null;
}

function CommentNodeView({
  comment,
  onReply,
}: {
  comment: CommentNode;
  onReply: (parentId: string, body: string) => Promise<void>;
}) {
  const [reply, setReply] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <div className="comment-node">
      <div className="comment-body">
        <strong>
          {comment.author} <span>{comment.handle}</span>
        </strong>
        <p>{comment.body}</p>
        <small>{comment.postedAt}</small>
      </div>
      <form
        className="reply-form"
        onSubmit={async (event) => {
          event.preventDefault();

          if (!reply.trim() || pending) {
            return;
          }

          setPending(true);

          try {
            await onReply(comment.id, reply.trim());
            setReply("");
          } finally {
            setPending(false);
          }
        }}
      >
        <input
          value={reply}
          onChange={(event) => setReply(event.target.value)}
          placeholder="Tulis balasan..."
        />
        <button className="square-button" type="submit" disabled={pending}>
          Balas
        </button>
      </form>
      {comment.replies.length ? (
        <div className="comment-list">
          {comment.replies.map((nestedComment) => (
            <CommentNodeView key={nestedComment.id} comment={nestedComment} onReply={onReply} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function CommentThread({ thread, matchId, articleId }: CommentThreadProps) {
  const [comments, setComments] = useState(thread.comments);
  const [message, setMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setComments(thread.comments);
  }, [thread.comments, thread.id]);

  useEffect(() => {
    if (!matchId && !articleId) {
      return;
    }

    const supabase = createSupabaseBrowserClient();
    let mounted = true;

    const refreshComments = async () => {
      const nextThread = await fetchThread(matchId, thread.teamId, articleId);

      if (mounted && nextThread) {
        setComments(nextThread.comments);
      }
    };

    void refreshComments();

    const channel =
      supabase?.channel(`forum-${matchId ?? articleId}`).on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "comments",
          filter: matchId ? `match_id=eq.${matchId}` : `article_id=eq.${articleId}`,
        },
        () => {
          void refreshComments();
        }
      ) ?? null;

    if (channel) {
      void channel.subscribe();
    }

    return () => {
      mounted = false;

      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
    };
  }, [articleId, matchId, thread.teamId]);

  const refreshComments = async () => {
    const nextThread = await fetchThread(matchId, thread.teamId, articleId);

    if (nextThread) {
      setComments(nextThread.comments);
    }
  };

  const submitToForum = async (url: string, body: Record<string, string | undefined>) => {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const payload = (await response.json()) as ThreadPayload;

    if (!response.ok || payload.persisted === false) {
      setStatusMessage(payload.reason ?? payload.error ?? "Komentar tidak bisa disimpan.");
      return false;
    }

    await refreshComments();
    setStatusMessage("Komentar tersimpan.");
    return true;
  };

  const handleReply = async (parentId: string, body: string) => {
    setStatusMessage("Menyimpan balasan...");

    await submitToForum("/api/forum/replies", {
      parentCommentId: parentId,
      body,
      matchId,
      articleId,
    });
  };

  const handleComment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!message.trim() || pending) {
      return;
    }

    setPending(true);
    setStatusMessage("Menyimpan komentar...");

    try {
      const saved = await submitToForum("/api/forum/threads", {
        title: thread.title,
        body: message.trim(),
        matchId,
        articleId,
      });

      if (saved) {
        setMessage("");
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="panel">
      <div className="panel-body">
        <p className="kicker">Komentar Realtime</p>
        <h2>{thread.title}</h2>
        <p>{thread.excerpt}</p>
        <form className="composer-form" onSubmit={handleComment}>
          <textarea
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Bagikan reaksi langsung Anda..."
          />
          <button className="thread-button" type="submit" disabled={pending}>
            Kirim Komentar
          </button>
        </form>
        {statusMessage ? <p className="prediction-message">{statusMessage}</p> : null}
        <div className="comment-list">
          {comments.map((comment) => (
            <CommentNodeView key={comment.id} comment={comment} onReply={handleReply} />
          ))}
        </div>
      </div>
    </section>
  );
}
