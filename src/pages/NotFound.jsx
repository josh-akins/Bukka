import { ArrowRight, Home, UtensilsCrossed } from "lucide-react";
import { Link } from "react-router-dom";
import Container from "../components/SectionContainer";

export default function NotFoundPage() {
  return (
    <section className="bg-gray-50 py-16 sm:py-20 md:py-24">
      <Container>
        <div className="mx-auto max-w-2xl rounded-3xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
            <UtensilsCrossed className="h-8 w-8" aria-hidden="true" />
          </div>

          <p
            className="mt-7 text-7xl font-extrabold tracking-tight text-emerald-800 sm:text-8xl"
            aria-label="Error 404"
          >
            404
          </p>
          <h1 className="mt-2 text-3xl font-bold text-emerald-950 sm:text-4xl">
            Page not found
          </h1>
          <p className="mx-auto mt-4 max-w-md leading-relaxed text-gray-600">
            We couldn&apos;t find the page you&apos;re looking for. The link may be
            incorrect or the page may have moved.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#083324] px-6 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Go home
            </Link>
            <Link
              to="/menu"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white px-6 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
            >
              Browse menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
