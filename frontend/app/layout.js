import "./globals.scss";
import AuthGate from "../components/AuthGate";

export const metadata = {
  title: "CodeQuest — Learn to Code",
  description: "A Duolingo-style app for learning to code, powered by a NestJS API.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white font-body">
        <AuthGate>{children}</AuthGate>
      </body>
    </html>
  );
}
