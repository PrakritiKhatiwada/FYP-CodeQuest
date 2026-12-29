"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BigButton, Card } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";
import styles from "./register.module.scss";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(name, email, password);
      router.replace("/");
    } catch (err) {
      setError(err.message || "Couldn't create your account");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.brand}>
        <div className={styles.logo}>
          {"</>"}
        </div>
        <span className={styles.title}>CodeQuest</span>
      </div>

      <Card>
        <h1 className={styles.cardHeading}>Create your account</h1>
        <p className={styles.cardSubtitle}>Start learning to code today, for free.</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            type="text"
            required
            minLength={2}
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={styles.input}
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={styles.input}
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min. 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={styles.input}
          />
          {error && <p className={styles.error}>{error}</p>}
          <div className={styles.submitWrap}>
            <BigButton
              type="submit"
              disabled={submitting}
              label={submitting ? "CREATING ACCOUNT…" : "CREATE ACCOUNT"}
              color="green"
            />
          </div>
        </form>
      </Card>

      <p className={styles.footer}>
        Already have an account?{" "}
        <Link href="/login">
          Log in
        </Link>
      </p>
    </div>
  );
}
