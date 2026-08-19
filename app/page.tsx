import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-pink-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-pink-500">
          Lumi Booth 📸
        </h1>

        <p className="mt-4 text-gray-600">
          Capture your little moments ♡
        </p>

        <Link
          href="/booth"
          className="mt-8 inline-block rounded-full bg-pink-500 px-8 py-3 font-semibold text-white transition hover:bg-pink-600"
        >
          Start Photobooth
        </Link>
      </div>
    </main>
  );
}