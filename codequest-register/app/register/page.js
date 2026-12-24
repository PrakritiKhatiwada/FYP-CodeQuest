import { redirect } from "next/navigation";
import RegisterForm from "../../components/RegisterForm";
import { getSessionUser } from "../../lib/session";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  if (await getSessionUser()) redirect("/dashboard");
  return <RegisterForm />;
}
