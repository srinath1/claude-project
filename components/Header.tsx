import Link from 'next/link';

export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-4xl px-4 h-14 flex items-center">
        <Link
          href="/dashboard"
          className="text-lg font-bold tracking-tight text-gray-900 hover:text-gray-600 transition-colors"
        >
          NoteApp
        </Link>
      </div>
    </header>
  );
}
