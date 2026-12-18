"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PartyPopper } from "lucide-react";
import { BigButton, Card } from "../../components/UI";

export default function WelcomePage() {
  const [name, setName] = useState("");

  useEffect(() => {
    try {
      setName(window.sessionStorage.getItem("cq_new_user") || "");
    } catch {}
  }, []);

  return (
    <div className="w-full max-w-sm">
      <Card className="p-8 text-center cq-pop">
        <div className="w-16 h-16 rounded-full bg-cq-greenBg flex items-center justify-center mx-auto mb-4">
          <PartyPopper size={32} className="text-cq-greenDark" />
        </div>
        <h1 className="font-display font-extrabold text-2xl text-cq-ink mb-1">
          {name ? `Welcome, ${name}!` : "Account created!"}
        </h1>
        <p className="text-sm text-cq-gray font-bold mb-6">Your account is ready. Your first lesson is waiting.</p>
        <Link href="/register" className="block">
          <BigButton label="REGISTER ANOTHER ACCOUNT" color="blue" />
        </Link>
      </Card>
    </div>
  );
}
