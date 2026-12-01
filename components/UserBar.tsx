import Link from "next/link";

// Bar for a signed-in customer. On SSR routes it is rendered on the server from the session cookie.
export function UserBar({ user }: { user: string | null }) {
  return (
    <div className="user-bar">
      {user ? (
        <>Zalogowany: <strong>{user}</strong> · Twoje rabaty i historia zamówień</>
      ) : (
        <>Gość · <Link href="/">zaloguj się</Link>, żeby zobaczyć swoje ceny</>
      )}
    </div>
  );
}
