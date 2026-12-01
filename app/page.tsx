import Link from "next/link";
import { productSlugs } from "@/lib/api";

const variants = [
  ["ssr", "SSR: cookie sesji w layoucie, fetch z no-store"],
  ["naive", "SSR + revalidate = 60"],
  ["gsp", "dane z cache, bez cookies, bez generateStaticParams"],
  ["broken", "ISR, ale layout dalej czyta cookie"],
  ["nostore", "ISR, ale klient API dalej wysyła no-store"],
  ["force", "broken + dynamic = 'force-static'"],
  ["isr", "ISR, użytkownik czytany w przeglądarce, miejsce zarezerwowane"],
  ["isr-shift", "ISR bez rezerwacji miejsca"],
];

export default function Home() {
  return (
    <main className="index">
      <h1>SSR → ISR: warianty</h1>
      <p>
        Sesja demo: <a href="/session?user=firma-a">zaloguj jako firma-a</a> · <a href="/session">wyloguj</a>
      </p>
      <table>
        <tbody>
          {variants.map(([name, label]) => (
            <tr key={name}>
              <td><code>{name}</code></td>
              <td>{label}</td>
              <td>
                {productSlugs.map((slug) => (
                  <Link key={slug} href={`/${name}/p/${slug}`} prefetch={false} style={{ marginRight: 12 }}>{slug}</Link>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
