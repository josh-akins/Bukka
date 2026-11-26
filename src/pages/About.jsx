import {
  ArrowRight,
  Compass,
  Heart,
  Search,
  ShoppingBag,
  Utensils,
} from "lucide-react";
import { Link } from "react-router-dom";
import Container from "../components/SectionContainer";

const experienceHighlights = [
  {
    icon: Utensils,
    title: "Familiar Nigerian meals",
    description: "Discover dishes inspired by the flavours and comfort of a Nigerian Buka.",
  },
  {
    icon: Compass,
    title: "A varied menu",
    description: "Move from everyday favourites to something new whenever you browse.",
  },
  {
    icon: Search,
    title: "Simple discovery",
    description: "Search, filter and explore meals in a way that keeps choosing easy.",
  },
  {
    icon: ShoppingBag,
    title: "Convenient ordering",
    description: "Keep the journey from finding a meal to reviewing your order straightforward.",
  },
];

const foodPrinciples = [
  "Keep the flavours familiar",
  "Make room for variety",
  "Make choosing feel easy",
];

function SectionIntro({ eyebrow, title, description, light = false }) {
  return (
    <div className={light ? "text-white" : "text-emerald-950"}>
      <p
        className={[
          "text-sm font-semibold uppercase tracking-[0.2em]",
          light ? "text-emerald-200" : "text-emerald-700",
        ].join(" ")}
      >
        {eyebrow}
      </p>
      <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h2>
      <p
        className={[
          "mt-4 max-w-2xl leading-relaxed",
          light ? "text-emerald-50/80" : "text-gray-600",
        ].join(" ")}
      >
        {description}
      </p>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="bg-gray-50">
      <section className="overflow-hidden bg-linear-to-b from-emerald-50 via-white to-white py-12 sm:py-16 md:py-20">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,28rem)] lg:gap-16">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
                About Bukka
              </p>
              <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-emerald-950 sm:text-5xl md:text-6xl">
                The taste of home, made easier to discover.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
                Bukka brings the familiar taste and comfort of Nigerian Buka meals into a convenient food ordering experience.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/menu"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#083324] px-6 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
                >
                  Explore our menu
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/book-a-table"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-emerald-200 bg-white px-6 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
                >
                  Book a table
                </Link>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute inset-6 rounded-full bg-emerald-200/60 blur-3xl" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white p-3 shadow-xl">
                <img
                  src="/images/hero1.png"
                  alt="A warm Nigerian meal served with rice and chicken"
                  className="aspect-square w-full rounded-[1.5rem] object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-14 sm:py-18 md:py-24">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
            <div className="order-2 lg:order-1">
              <div className="overflow-hidden rounded-[2rem] bg-emerald-50 p-5 shadow-sm sm:p-8">
                <img
                  src="/images/smokeyJollofWithTurkey.png"
                  alt="Smokey jollof rice served with grilled chicken"
                  loading="lazy"
                  decoding="async"
                  className="mx-auto aspect-square w-full max-w-md object-contain"
                />
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <SectionIntro
                eyebrow="Our story"
                title="A modern take on a familiar food experience."
                description="Bukka is built around the idea of a modern Nigerian Buka: a welcoming place to find satisfying local dishes, recognise something you love, and discover your next favourite meal."
              />
              <p className="mt-5 max-w-2xl leading-relaxed text-gray-600">
                The website brings that idea into a simple digital experience, making it easier to explore the menu, save meals, place a frontend demo order and request a table reservation.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-[#083324] py-14 sm:py-18 md:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-16">
            <SectionIntro
              light
              eyebrow="Our food philosophy"
              title="Good food should feel familiar, varied and easy to enjoy."
              description="Bukka focuses on the feeling behind a good meal: comfort, choice and a straightforward way to find what you are in the mood for."
            />
            <div className="grid gap-4 sm:grid-cols-3">
              {foodPrinciples.map((principle, index) => (
                <article
                  key={principle}
                  className="rounded-2xl border border-emerald-700/70 bg-emerald-900/40 p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-200 text-sm font-extrabold text-emerald-950">
                    0{index + 1}
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-white">{principle}</h3>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-18 md:py-24">
        <Container>
          <SectionIntro
            eyebrow="What you can expect"
            title="A food discovery experience with less friction."
            description="Every part of Bukka is designed to help you move from appetite to action with clarity."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {experienceHighlights.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-emerald-950">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{description}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="pb-14 sm:pb-18 md:pb-24">
        <Container>
          <div className="overflow-hidden rounded-[2rem] bg-emerald-100 px-6 py-12 text-center sm:px-10 md:py-16">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-emerald-800 shadow-sm">
              <Heart className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold text-emerald-950 sm:text-4xl">
              Find something that feels like home.
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-relaxed text-emerald-900/75">
              Explore the Bukka menu and discover a meal for your next craving.
            </p>
            <Link
              to="/menu"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#083324] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
            >
              Explore our menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
