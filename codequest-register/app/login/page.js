import { redirect } from "next/navigation";
import LoginForm from "../../components/LoginForm";
import { getSessionUser } from "../../lib/session";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/dashboard");
  return <LoginForm />;
}
