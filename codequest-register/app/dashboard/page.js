import { redirect } from "next/navigation";
import { Flame, Star } from "lucide-react";
import { Card } from "../../components/UI";
import LogoutButton from "../../components/LogoutButton";
import { getSessionUser } from "../../lib/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "CodeQuest: Dashboard" };

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const joined = new Date(user.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="w-full max-w-sm py-8">
      <div className="flex items-center justify-center gap-2 mb-6">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-extrabold bg-cq-green">
          {"</>"}
        </div>
        <span className="font-extrabold text-2xl text-cq-green font-display">CodeQuest</span>
      </div>

      <Card className="p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-cq-greenBg flex items-center justify-center mx-auto mb-3 text-2xl font-extrabold text-cq-greenDark">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <h1 className="font-display font-extrabold text-2xl text-cq-ink">Welcome, {user.name}!</h1>
        <p className="text-sm text-cq-gray font-bold mb-1">{user.email}</p>
        <p className="text-xs text-cq-gray font-bold mb-5">Member since {joined}</p>

        <div className="flex items-center justify-center gap-5 mb-6 py-2.5 rounded-xl bg-cq-greenBg/50 text-sm font-extrabold text-cq-ink">
          <span className="flex items-center gap-1">
            <Flame size={16} className="text-cq-yellowDark" /> 0 day streak
          </span>
          <span className="flex items-center gap-1">
            <Star size={16} className="text-cq-yellowDark" /> 0 XP
          </span>
        </div>

        <LogoutButton />
      </Card>
    </div>
  );
}
