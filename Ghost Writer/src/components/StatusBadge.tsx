import type { PostStatus } from "@/types";

const statusStyles: Record<PostStatus, string> = {
  draft: "badge-draft",
  approved: "badge-approved",
  published: "badge-published",
  scheduled: "badge-approved",
};

export function StatusBadge({ status }: { status: PostStatus }) {
  return (
    <span className={statusStyles[status]}>
      {status}
    </span>
  );
}
