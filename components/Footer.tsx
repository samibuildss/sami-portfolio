export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/5 px-6 py-8 lg:px-8">
      <div className="mx-auto flex max-w-6xl justify-center">
        <p className="text-sm text-zinc-500">© {year} Sami Houtsonen</p>
      </div>
    </footer>
  );
}
