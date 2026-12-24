import "./globals.css";

export const metadata = {
  title: "CodeQuest",
  description: "Learn HTML, JavaScript, Python and more, one small lesson a day.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-cq-bgSoft font-body min-h-screen flex items-center justify-center px-4">{children}</body>
    </html>
  );
}
