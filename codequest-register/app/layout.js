import "./globals.css";

export const metadata = {
  title: "CodeQuest: Create your account",
  description: "Register for CodeQuest and start learning to code.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-cq-bgSoft font-body min-h-screen flex items-center justify-center px-4">{children}</body>
    </html>
  );
}
