import "@fontsource/great-vibes/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "./style.css";
import "./story.css";
export const metadata = {
  title: "Together 2027 · Новогодняя сказка",
  description: "С наступающим Новым годом!",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
