import "./style.css";

export const metadata = { title: "PaperTrail" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <a href="/">Operations</a>
          <a href="/status">Check my order</a>
          <a href="/assistant">Assistant</a>
        </nav>
        {children}
      </body>
    </html>
  );
}
