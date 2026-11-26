import {
  ArrowRight,
  ChefHat,
  Compass,
  Heart,
  Utensils,
} from "lucide-react";
import { Link } from "react-router-dom";
import MenuCard from "../components/menu/MenuCard";
import Container from "../components/SectionContainer";
import { menuItems } from "../data/menu";

const chefSpecials = menuItems.filter(
  (item) => item.category === "daily-specials",
);

const selectionHighlights = [
  {
    icon: Heart,
    title: "Comforting favourites",
    description: "Explore meal combinations that feel familiar and satisfying.",
  },
  {
    icon: Utensils,
    title: "Different flavours",
    description: "Find a simple way to discover dishes beyond your usual order.",
  },
  {
    icon: Compass,
    title: "Easy to explore",
    description: "Browse the selection, open a meal for more detail and choose what fits your mood.",
  },
];

function EmptySpecialsState() {
  return (
    <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-12 text-center sm:px-8">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-emerald-800 shadow-sm">
        <ChefHat className="h-8 w-8" aria-hidden="true" />
      </div>
      <h2 className="mt-5 text-2xl font-bold text-emerald-950">
        No specials are available right now
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-600">
        Explore the full menu to find something delicious for your next meal.
      </p>
      <Link
        to="/menu"
        className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
      >
        Explore the menu
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function ChefsSpecialsPage() {
  return (
    <div className="bg-gray-50">
      <section className="overflow-hidden bg-linear-to-b from-emerald-50 via-white to-white py-12 sm:py-16 md:py-20">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,28rem)] lg:gap-16">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Chef&apos;s specials
              </p>
              <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-emerald-950 sm:text-5xl md:text-6xl">
                Something special is cooking.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
                Discover a selection of delicious meals picked to make your next Bukka experience even more satisfying.
              </p>
              <Link
                to="/menu"
                className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#083324] px-6 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                Explore our menu
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute inset-6 rounded-full bg-emerald-200/60 blur-3xl" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white p-3 shadow-xl">
                <img
                  src="/images/hero1.png"
                  alt="A Nigerian meal served with rice and chicken"
                  className="aspect-square w-full rounded-[1.5rem] object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-18 md:py-24" aria-labelledby="specials-collection-heading">
        <Container>
          <div className="flex flex-col gap-4 border-b border-gray-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
                The selection
              </p>
              <h2 id="specials-collection-heading" className="mt-2 text-3xl font-bold text-emerald-950 sm:text-4xl">
                Explore the specials
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-gray-600">
              These meals come from Bukka&apos;s existing daily specials selection. Availability is shown on each meal card.
            </p>
          </div>

          {chefSpecials.length > 0 ? (
            <div className="mt-10 grid w-full grid-cols-1 justify-items-center gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
              {chefSpecials.map((item) => (
                <MenuCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptySpecialsState />
            </div>
          )}
        </Container>
      </section>

      <section className="bg-white py-14 sm:py-18 md:py-24" aria-labelledby="why-specials-heading">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
              Why try our specials?
            </p>
            <h2 id="why-specials-heading" className="mt-2 text-3xl font-bold text-emerald-950 sm:text-4xl">
              A simple invitation to try something new.
            </h2>
            <p className="mt-4 leading-relaxed text-gray-600">
              The specials collection brings together a small, easy-to-browse selection from the menu so you can find a satisfying meal without overthinking it.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {selectionHighlights.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-gray-100 bg-gray-50 p-5 text-center shadow-sm sm:p-6"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-emerald-950">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{description}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-18 md:py-24">
        <Container>
          <div className="rounded-[2rem] bg-[#083324] px-6 py-12 text-center sm:px-10 md:py-16">
            <ChefHat className="mx-auto h-9 w-9 text-emerald-200" aria-hidden="true" />
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold text-white sm:text-4xl">
              Still looking for inspiration?
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-relaxed text-emerald-50/80">
              Browse the full Bukka menu and discover more meals, flavours and combinations.
            </p>
            <Link
              to="/menu"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-emerald-950 transition-colors hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-emerald-950"
            >
              Explore the full menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
