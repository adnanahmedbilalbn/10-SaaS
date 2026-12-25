import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { getSessionUser } from "@/lib/auth/session";
import { getUserDocuments } from "@/lib/db";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
import { FilePlus, Archive, Clock, CheckCircle, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const documents = await getUserDocuments(user.id);
  const recent = documents.slice(0, 5);
  const draftCount = documents.filter((d) => d.status === "draft").length;
  const signedCount = documents.filter((d) => d.status === "signed" || d.status === "executed").length;

  return (
    <AppLayout>
      <div className="p-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-parchment">
              Welcome back, {user.full_name.split(" ")[0]}
            </h1>
            <p className="mt-1 text-muted">Your legal document command center</p>
          </div>
          <Link href="/new" className="btn-primary gap-2">
            <FilePlus size={18} /> New Document
          </Link>
        </div>

        {!user.email_verified && (
          <div className="disclaimer-banner mt-6">
            <AlertTriangle className="mr-2 inline text-gold" size={16} />
            Please verify your email to unlock all features.{" "}
            <Link href="/verify-pending" className="text-gold underline">Resend verification</Link>
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Documents", value: documents.length, icon: Archive },
            { label: "Drafts", value: draftCount, icon: Clock },
            { label: "Signed", value: signedCount, icon: CheckCircle },
            { label: "Docs This Month", value: user.documents_used_this_month, icon: FilePlus },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="card p-5">
              <Icon className="text-gold" size={20} />
              <div className="mt-3 font-serif text-3xl font-bold text-parchment">{value}</div>
              <div className="text-sm text-muted">{label}</div>
            </div>
          ))}
        </div>

        <div className="gold-divider my-8" />

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-xl text-parchment">Recent Documents</h2>
            {recent.length === 0 ? (
              <div className="card mt-4 p-8 text-center">
                <p className="text-muted">No documents yet.</p>
                <Link href="/new" className="btn-primary mt-4 inline-flex">Create your first document</Link>
              </div>
            ) : (
              <div className="card mt-4 divide-y divide-border">
                {recent.map((doc) => (
                  <Link
                    key={doc.id}
                    href={`/document/${doc.id}`}
                    className="flex items-center justify-between p-4 transition-colors hover:bg-[#2A2A2A]"
                  >
                    <div>
                      <div className="font-medium text-parchment">{doc.name}</div>
                      <div className="text-xs text-muted">{doc.type} · {doc.jurisdiction}</div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs capitalize status-${doc.status}`}>{doc.status}</span>
                      <div className="text-xs text-muted">{format(new Date(doc.created_at), "MMM d, yyyy")}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="font-serif text-xl text-parchment">Quick Actions</h2>
            <div className="mt-4 grid gap-3">
              {[
                { href: "/new", label: "Create New Document", desc: "Start from 40+ templates" },
                { href: "/vault", label: "Document Vault", desc: "Browse all your documents" },
                { href: "/clauses", label: "Clause Library", desc: "200+ pre-drafted clauses" },
                { href: "/settings/billing", label: "Manage Billing", desc: "Upgrade your plan" },
              ].map((action) => (
                <Link key={action.href} href={action.href} className="card card-hover p-4">
                  <div className="font-medium text-parchment">{action.label}</div>
                  <div className="text-xs text-muted">{action.desc}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
