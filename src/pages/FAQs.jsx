import { ChevronDown, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import Container from "../components/SectionContainer";

const FAQ_CATEGORIES = [
  {
    id: "ordering",
    label: "Ordering and Checkout",
    questions: [
      {
        question: "How do I place an order?",
        answer:
          "Browse the menu, add available meals to your cart, review your quantities, then continue to checkout. After entering your delivery details, you can review and place a demo order.",
      },
      {
        question: "Can I add multiple meals to my cart?",
        answer:
          "Yes. Add as many available meals as you like from the menu or meal detail pages. Your cart keeps each meal and its quantity together in one order summary.",
      },
      {
        question: "Can I change meal quantities?",
        answer:
          "Yes. Use the plus and minus quantity controls on the menu cards or in your cart. Decreasing the last item removes it from the cart.",
      },
      {
        question: "What happens when a meal is unavailable?",
        answer:
          "Unavailable meals are marked clearly and cannot be added to the cart. If a saved cart contains a meal that is no longer available, checkout asks you to return to the cart and remove it.",
      },
      {
        question: "Can I remove items from my cart?",
        answer:
          "Yes. Use the Remove control beside an item, or use Clear cart to remove everything after confirming the action.",
      },
      {
        question: "Can I checkout without an account?",
        answer:
          "Yes. Bukka does not require authentication for checkout. You can enter your customer and delivery information directly, with an optional saved address if you have created one in the account area.",
      },
    ],
  },
  {
    id: "menu",
    label: "Menu and Meals",
    questions: [
      {
        question: "How do I explore the menu?",
        answer:
          "Open Our Menu from the navigation. You can search by meal name or description, filter by category, price, featured status and available days, then move through the results with pagination.",
      },
      {
        question: "What are Chef's Specials?",
        answer:
          "Chef's Specials are the meals in the existing daily-specials category. The page uses that category rather than treating every featured meal as a special.",
      },
      {
        question: "What does Featured mean?",
        answer:
          "Featured is an existing menu flag used to highlight selected meals on the Featured page and in the menu filter. It is separate from the daily-specials category.",
      },
      {
        question: "Why are some meals unavailable?",
        answer:
          "The menu data can mark a meal as unavailable or assign it to particular available days. The frontend displays that state and prevents unavailable meals from being added to the cart.",
      },
      {
        question: "Can I view meal details before ordering?",
        answer:
          "Yes. Select a meal card to open its detail page, where you can review its description, price, availability information and ordering control before adding it to your cart.",
      },
    ],
  },
  {
    id: "account",
    label: "Orders and Account",
    questions: [
      {
        question: "Can I view my previous orders?",
        answer:
          "Yes. Open Account and choose Orders to view demo orders saved in this browser. You can search by order reference and filter the saved order list by status.",
      },
      {
        question: "Can I see the details of an order?",
        answer:
          "Yes. Each saved order has a details page with its reference, customer and delivery information, saved meals, pricing snapshot and demo payment status.",
      },
      {
        question: "Can I update my profile?",
        answer:
          "Yes. Account → Profile lets you update your name, email address and phone number. The profile is stored locally in this browser and can prefill parts of future flows.",
      },
      {
        question: "Can I save delivery addresses?",
        answer:
          "Yes. Account → Addresses lets you add, edit, delete and set a default delivery address. A saved default address can be selected when you check out.",
      },
      {
        question: "What happens if I refresh the page?",
        answer:
          "Cart items, saved orders, booking requests, profile details, addresses, wishlist items and settings are stored locally and can be restored after a refresh. In-progress form values that have not been submitted are not a permanent saved record.",
      },
    ],
  },
  {
    id: "reservations",
    label: "Reservations",
    questions: [
      {
        question: "How do I book a table?",
        answer:
          "Open Book a Table, complete the customer and visit details, review your request and submit it. The saved request then appears on its confirmation page and in Account → Bookings.",
      },
      {
        question: "Do I need to create an account before making a reservation?",
        answer:
          "No. The reservation form can be completed without signing in or creating an account.",
      },
      {
        question: "Can I choose my preferred seating?",
        answer:
          "Yes. The reservation form includes seating preference options, along with an optional occasion and special requests.",
      },
      {
        question: "Can I edit or cancel a reservation?",
        answer:
          "Before submitting, you can move back through the reservation steps and edit your details. After a request is saved, pending requests can be cancelled from the booking card or booking details page; editing saved requests is not currently available.",
      },
      {
        question: "Does submitting a reservation guarantee a confirmed table?",
        answer:
          "No. Reservations are saved as pending demo booking requests. The frontend does not check live availability, notify restaurant staff or guarantee a confirmed table.",
      },
      {
        question: "Where can I see my reservations?",
        answer:
          "Open Account → Bookings to view Upcoming, Today and Past reservations, combine those views with a status filter and open individual booking details.",
      },
    ],
  },
  {
    id: "newsletter",
    label: "Newsletter and Preferences",
    questions: [
      {
        question: "Is subscribing to the newsletter compulsory?",
        answer:
          "No. Newsletter consent on the reservation form is optional. Your choice is saved with that booking request and is not required to submit it.",
      },
      {
        question: "Can I change my newsletter preference?",
        answer:
          "Yes. Account → Settings → Communication lets you switch Newsletter Subscription on or off. That current preference is separate from the consent saved on historical bookings.",
      },
      {
        question: "Does the application send actual newsletters?",
        answer:
          "No. Newsletter preferences are stored in this frontend demo only. No email campaign or newsletter delivery service is connected.",
      },
    ],
  },
  {
    id: "demo",
    label: "Payments and Demo Information",
    questions: [
      {
        question: "Can I make an actual payment?",
        answer:
          "No. Checkout creates a frontend demo order and does not process payments or collect payment details.",
      },
      {
        question: "Are my orders sent to a real restaurant?",
        answer:
          "No. Orders and reservations are saved locally in this browser for demonstration purposes and are not transmitted to a restaurant.",
      },
      {
        question: "Is Bukka currently a live restaurant service?",
        answer:
          "Bukka is a frontend portfolio demonstration. It does not currently provide live restaurant fulfilment, live availability checks, staff notifications or backend account services.",
      },
    ],
  },
];

const ALL_CATEGORIES = "all";

function getQuestionId(categoryId, questionIndex) {
  return `faq-${categoryId}-${questionIndex}`;
}

function FAQItem({ item, id, isOpen, onToggle }) {
  const answerId = `${id}-answer`;

  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <h3>
        <button
          type="button"
          id={`${id}-question`}
          aria-expanded={isOpen}
          aria-controls={answerId}
          onClick={onToggle}
          className="flex min-h-16 w-full items-center justify-between gap-5 py-4 text-left text-sm font-bold text-emerald-950 transition-colors hover:text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 motion-reduce:transition-none sm:text-base"
        >
          <span>{item.question}</span>
          <ChevronDown
            className={["h-5 w-5 shrink-0 transition-transform motion-reduce:transition-none", isOpen ? "rotate-180" : ""].join(" ")}
            aria-hidden="true"
          />
        </button>
      </h3>
      {isOpen && (
        <div
          id={answerId}
          aria-labelledby={`${id}-question`}
          className="pb-5 pr-8 text-sm leading-relaxed text-gray-600"
          role="region"
        >
          {item.answer}
        </div>
      )}
    </div>
  );
}

export default function FAQsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);
  const [openQuestionId, setOpenQuestionId] = useState(null);

  const filteredCategories = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return FAQ_CATEGORIES.map((category) => ({
      ...category,
      questions: category.questions.filter((item) => {
        if (!normalizedQuery) {
          return true;
        }

        return [category.label, item.question, item.answer].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        );
      }),
    })).filter(
      (category) =>
        (selectedCategory === ALL_CATEGORIES || category.id === selectedCategory) &&
        category.questions.length > 0,
    );
  }, [searchQuery, selectedCategory]);

  const visibleQuestionCount = filteredCategories.reduce(
    (total, category) => total + category.questions.length,
    0,
  );
  const hasFilters = Boolean(searchQuery.trim()) || selectedCategory !== ALL_CATEGORIES;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory(ALL_CATEGORIES);
    setOpenQuestionId(null);
  };

  return (
    <section className="bg-gray-50 py-12 sm:py-16 md:py-20">
      <Container>
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Help centre
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-emerald-950 sm:text-5xl">
            How can we help?
          </h1>
          <p className="mt-5 text-base leading-relaxed text-gray-600 sm:text-lg">
            Find answers to common questions about exploring our menu, placing orders, making reservations and using Bukka.
          </p>
        </header>

        <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
          <label htmlFor="faq-search" className="text-sm font-bold text-emerald-950">
            Search frequently asked questions
          </label>
          <div className="relative mt-2">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              id="faq-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search orders, bookings, payments..."
              className="min-h-12 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-11 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 motion-reduce:transition-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear FAQ search"
                className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 motion-reduce:transition-none"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <nav className="mt-8 overflow-x-auto pb-2" aria-label="FAQ categories">
          <div className="flex min-w-max justify-center gap-2 px-1 lg:flex-wrap">
            <button
              type="button"
              aria-pressed={selectedCategory === ALL_CATEGORIES}
              onClick={() => setSelectedCategory(ALL_CATEGORIES)}
              className={[
                "min-h-11 rounded-full px-4 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 motion-reduce:transition-none",
                selectedCategory === ALL_CATEGORIES
                  ? "bg-[#083324] text-white"
                  : "border border-gray-200 bg-white text-gray-700 hover:border-emerald-200 hover:text-emerald-900",
              ].join(" ")}
            >
              All questions
            </button>
            {FAQ_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={[
                  "min-h-11 rounded-full px-4 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 motion-reduce:transition-none",
                  selectedCategory === category.id
                    ? "bg-[#083324] text-white"
                    : "border border-gray-200 bg-white text-gray-700 hover:border-emerald-200 hover:text-emerald-900",
                ].join(" ")}
              >
                {category.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="mx-auto mt-8 max-w-4xl" aria-live="polite">
          {filteredCategories.length > 0 ? (
            <div className="space-y-5">
              <p className="text-sm text-gray-600">
                Showing <span className="font-bold text-gray-900">{visibleQuestionCount}</span>{" "}
                {visibleQuestionCount === 1 ? "answer" : "answers"}
              </p>
              {filteredCategories.map((category) => (
                <section
                  key={category.id}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
                  aria-labelledby={`${category.id}-faq-heading`}
                >
                  <h2 id={`${category.id}-faq-heading`} className="text-xl font-bold text-emerald-950 sm:text-2xl">
                    {category.label}
                  </h2>
                  <div className="mt-4">
                    {category.questions.map((item) => {
                      const originalIndex = FAQ_CATEGORIES.find((entry) => entry.id === category.id).questions.indexOf(item);
                      const id = getQuestionId(category.id, originalIndex);

                      return (
                        <FAQItem
                          key={id}
                          id={id}
                          item={item}
                          isOpen={openQuestionId === id}
                          onToggle={() => setOpenQuestionId((currentId) => (currentId === id ? null : id))}
                        />
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-12 text-center sm:px-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-emerald-800 shadow-sm">
                <Search className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-2xl font-bold text-emerald-950">No matching questions</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-600">
                Try a different search term or browse all FAQ categories.
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
                >
                  Show all questions
                </button>
              )}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
