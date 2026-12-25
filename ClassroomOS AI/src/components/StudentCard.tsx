import type { Student } from "@/types";
import { getStatusLabel } from "@/lib/mock-data";
import Link from "next/link";
import Image from "next/image";

interface StudentCardProps {
  student: Student;
}

export function StudentCard({ student }: StudentCardProps) {
  const needsAttention = student.status === "needs_attention";

  return (
    <Link
      href={`/teacher/student/${student.id}`}
      className={`card card-hover block p-4 ${needsAttention ? "student-card-attention" : ""}`}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <Image
            src={student.avatar_url}
            alt={student.name}
            width={48}
            height={48}
            className="rounded-full bg-surface-raised"
          />
          {student.status === "active" && (
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface bg-sage">
              <span className="pulse-dot absolute inset-0 rounded-full" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold text-text">{student.name}</div>
          <div className={`text-xs status-${student.status.replace("_", "-")}`}>
            {getStatusLabel(student.status)}
          </div>
        </div>
      </div>
      {student.current_concept && (
        <div className="mt-3 text-xs text-muted">
          Working on: <span className="text-text/80">{student.current_concept.replace(/-/g, " ")}</span>
        </div>
      )}
    </Link>
  );
}
