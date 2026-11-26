import { ArrowUp, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import Container from "../components/SectionContainer";

const termsSections = [
  ["terms-introduction", "Introduction and acceptance"],
  ["terms-purpose", "Purpose of the application"],
  ["terms-menu", "Menu, pricing and availability"],
  ["terms-orders", "Cart, checkout and orders"],
  ["terms-payments", "Payments"],
  ["terms-reservations", "Table reservations"],
  ["terms-accounts", "Accounts and browser storage"],
  ["terms-newsletter", "Newsletter and contact"],
  ["terms-use", "Acceptable use"],
  ["terms-limitations", "Accuracy and limitations"],
  ["terms-changes", "Changes to the terms"],
  ["terms-contact", "Contact"],
  ["terms-disclaimer", "Demo disclaimer"],
];

function TermsSection({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-28 border-b border-gray-100 pb-8 last:border-b-0" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="text-2xl font-bold text-emerald-950 sm:text-3xl">
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-sm leading-7 text-gray-600 sm:text-base">
        {children}
      </div>
    </section>
  );
}

export default function TermsOfServicePage() {
  return (
    <section className="bg-gray-50 py-12 sm:py-16 md:py-20">
      <Container>
        <div className="mx-auto max-w-4xl">
          <header className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
              Bukka terms
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-emerald-950 sm:text-5xl">
              Terms of Service
            </h1>
            <p className="mt-4 max-w-3xl leading-relaxed text-gray-600">
              These terms explain the rules and limitations that apply when you use the Bukka frontend demonstration.
            </p>
            <p className="mt-5 text-sm font-semibold text-gray-500">
              Last updated: November 23, 2026
            </p>
          </header>

          <nav
            className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 sm:p-6"
            aria-labelledby="terms-contents-heading"
          >
            <h2 id="terms-contents-heading" className="text-lg font-bold text-emerald-950">
              On this page
            </h2>
            <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              {termsSections.map(([id, title], index) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-emerald-800 transition-colors hover:bg-white hover:text-emerald-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 motion-reduce:transition-none"
                  >
                    <span className="text-xs font-bold text-emerald-600">{index + 1}.</span>
                    {title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="mt-6 space-y-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8 md:p-10">
            <TermsSection id="terms-introduction" title="Introduction and acceptance">
              <p>
                Bukka is a frontend portfolio demonstration inspired by a Nigerian Buka-style food experience. By using the application, you acknowledge that you are interacting with a simulated interface rather than signing up for a live restaurant service or commercial ordering platform.
              </p>
              <p>
                These terms describe the current behavior of the demonstration in plain language. They are not legal advice and do not create a promise of real-world restaurant, delivery, payment or support services.
              </p>
            </TermsSection>

            <TermsSection id="terms-purpose" title="Purpose of the application">
              <p>
                The application showcases a Nigerian Buka-inspired menu, meal discovery, cart interactions, checkout screens, demo orders, table reservation requests and customer account interfaces for frontend portfolio purposes.
              </p>
              <p>
                Features are intended to demonstrate client-side user journeys and interface behavior. They are not connected to a restaurant operation, fulfilment team or backend account system.
              </p>
            </TermsSection>

            <TermsSection id="terms-menu" title="Menu, pricing and availability">
              <ul className="list-disc space-y-2 pl-5 marker:text-emerald-700">
                <li>Meal names, descriptions, images, categories and prices are demonstration content.</li>
                <li>Availability indicators come from the application&apos;s menu data and are not real-time restaurant inventory.</li>
                <li>Some meals may be marked unavailable or associated with particular available days.</li>
                <li>Menu content and displayed prices may change as the project evolves.</li>
                <li>Displayed prices are not commercial offers and cannot be used to request a real order.</li>
              </ul>
              <p>
                The application prevents unavailable meals from being added to the cart and validates orderable meals again when a demo order is created.
              </p>
            </TermsSection>

            <TermsSection id="terms-orders" title="Cart, checkout and orders">
              <p>
                You may add available meals to the cart, adjust quantities, remove items and review the current subtotal. Checkout allows you to enter customer and delivery details and review the information before placing a demo order.
              </p>
              <p>
                A successful checkout creates an order snapshot in the browser&apos;s local storage. The snapshot is used to demonstrate order confirmation, order history and order detail views. It is not transmitted to a restaurant, delivery service or fulfilment provider.
              </p>
              <p>
                Demo order history is not evidence of a real purchase, accepted order or delivery obligation. The cart is cleared only after the saved demo order has been verified locally and the application navigates to its confirmation page.
              </p>
            </TermsSection>

            <TermsSection id="terms-payments" title="Payments">
              <p>
                No live payment processing exists in the Bukka demonstration. Users cannot complete an actual commercial payment through the checkout interface.
              </p>
              <p>
                The project does not collect or process real payment card details. Checkout displays demo pricing information only, and no payment provider is connected.
              </p>
            </TermsSection>

            <TermsSection id="terms-reservations" title="Table reservations">
              <p>
                Visitors may submit a demo reservation request with customer details, date, time, guest count, seating preference, occasion, special requests and optional newsletter consent.
              </p>
              <ul className="list-disc space-y-2 pl-5 marker:text-emerald-700">
                <li>Reservation records may be saved in the browser for the Account Bookings and confirmation views.</li>
                <li>Requests remain pending demo records and are not sent to restaurant staff.</li>
                <li>The application does not perform a live availability check.</li>
                <li>A pending request is not a confirmed real-world table booking.</li>
                <li>Pending requests can be cancelled through the implemented booking controls.</li>
              </ul>
            </TermsSection>

            <TermsSection id="terms-accounts" title="Accounts and browser storage">
              <p>
                Account-related sections demonstrate frontend behavior only. There is no real authentication, sign-in session, server-managed customer account or logout service.
              </p>
              <p>
                Profile information, saved addresses, wishlist selections, communication preferences, cart contents, demo orders and reservation records may persist in browser local storage. Clearing browser or site data may remove those records, and they are associated with the browser rather than a verified customer account.
              </p>
            </TermsSection>

            <TermsSection id="terms-newsletter" title="Newsletter and contact">
              <p>
                Newsletter settings and reservation-level consent are demo preferences. No newsletter campaign, mailing list provider or email delivery service is connected.
              </p>
              <p>
                The Contact Us form validates input and displays a demo confirmation. It does not create a real support ticket, send an email or reach a support team.
              </p>
            </TermsSection>

            <TermsSection id="terms-use" title="Acceptable use">
              <p>When using the demonstration, please use it for its intended portfolio and exploration purposes. In particular, you should:</p>
              <ul className="list-disc space-y-2 pl-5 marker:text-emerald-700">
                <li>Avoid intentionally interfering with the application&apos;s interface or functionality.</li>
                <li>Do not misrepresent demo orders or reservations as real transactions or confirmed services.</li>
                <li>Do not attempt to misuse, disrupt or gain unauthorized access to the application or another person&apos;s browser data.</li>
                <li>Only enter information that you are comfortable using in a local browser demonstration.</li>
              </ul>
            </TermsSection>

            <TermsSection id="terms-limitations" title="Accuracy and limitations">
              <p>
                The application is provided as a portfolio demonstration. Some functionality is simulated, and the project may contain bugs, incomplete features or content that changes during development.
              </p>
              <p>
                The application is not a substitute for a live restaurant service. It does not guarantee menu accuracy, availability, order acceptance, payment processing, restaurant notification, reservation confirmation, delivery or customer support.
              </p>
            </TermsSection>

            <TermsSection id="terms-changes" title="Changes to the terms">
              <p>
                The demonstration, its menu content and these terms may change as the project is developed. The date at the top of this page indicates when this version was last updated.
              </p>
            </TermsSection>

            <TermsSection id="terms-contact" title="Contact">
              <p>
                For questions about the project interface, visit Contact Us and use the enquiry form. That form is also a frontend demonstration: messages are not transmitted to a real support team or inbox.
              </p>
              <Link
                to="/contact"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                Visit Contact Us
              </Link>
            </TermsSection>

            <TermsSection id="terms-disclaimer" title="Demo disclaimer">
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <p>
                  Bukka is a frontend portfolio project, not a live restaurant ordering or reservation service. It does not provide real payments, fulfilment, delivery, restaurant notifications, live availability, authentication or customer support transmission.
                </p>
              </div>
            </TermsSection>
          </article>

          <div className="mt-6 text-center">
            <a
              href="#terms-introduction"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 transition-colors hover:text-emerald-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
            >
              Back to top
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
