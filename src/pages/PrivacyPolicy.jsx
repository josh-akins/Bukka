import { ArrowUp, Database, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import Container from "../components/SectionContainer";

const policySections = [
  ["privacy-introduction", "Introduction"],
  ["privacy-information", "Information you may enter"],
  ["privacy-storage", "How information is stored"],
  ["privacy-use", "How information is used"],
  ["privacy-payments", "Payments and third parties"],
  ["privacy-newsletter", "Newsletter and contact forms"],
  ["privacy-retention", "Data retention and deletion"],
  ["privacy-children", "Children's privacy"],
  ["privacy-changes", "Changes to this policy"],
  ["privacy-contact", "Contact and questions"],
  ["privacy-disclaimer", "Demo disclaimer"],
];

const storageRecords = [
  {
    key: "bukka_customer_profile",
    data: "Name, email, phone number and profile update time.",
  },
  {
    key: "bukka_cart",
    data: "Cart meal references, names, images, unit prices and quantities.",
  },
  {
    key: "bukka_wishlist",
    data: "Meal IDs saved to the wishlist.",
  },
  {
    key: "bukka_addresses",
    data: "Saved recipient and delivery address details, timestamps and default-address state.",
  },
  {
    key: "bukka_orders",
    data: "Saved demo order references, customer and delivery details, item snapshots, pricing and status.",
  },
  {
    key: "bukka_bookings",
    data: "Booking references, customer details, reservation details, status and booking-level newsletter consent.",
  },
  {
    key: "bukka_customer_settings",
    data: "Communication preference switches, including newsletter subscription.",
  },
];

function PolicySection({ id, title, children }) {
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

export default function PrivacyPolicyPage() {
  return (
    <section className="bg-gray-50 py-12 sm:py-16 md:py-20">
      <Container>
        <div className="mx-auto max-w-4xl">
          <header className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
              Bukka policy
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-emerald-950 sm:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-4 max-w-3xl leading-relaxed text-gray-600">
              This page explains how the Bukka frontend demonstration handles information entered while you explore its ordering, reservation and account features.
            </p>
            <p className="mt-5 text-sm font-semibold text-gray-500">
              Last updated: November 23, 2026
            </p>
          </header>

          <nav
            className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 sm:p-6"
            aria-labelledby="privacy-contents-heading"
          >
            <h2 id="privacy-contents-heading" className="text-lg font-bold text-emerald-950">
              On this page
            </h2>
            <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              {policySections.map(([id, title], index) => (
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
            <PolicySection id="privacy-introduction" title="Introduction">
              <p>
                Bukka is a frontend portfolio project inspired by a Nigerian Buka-style food experience. It is not a live commercial restaurant service, and this policy is a plain-language description of the current demonstration rather than legal advice or a statement of regulatory compliance.
              </p>
              <p>
                The application is designed to run in your browser. The information described below is used to make the demo features work on your device and is not sent to a Bukka backend.
              </p>
            </PolicySection>

            <PolicySection id="privacy-information" title="Information you may enter">
              <p>
                Depending on which features you use, the interface may allow you to enter or select the following information:
              </p>
              <ul className="list-disc space-y-2 pl-5 marker:text-emerald-700">
                <li>Profile information such as your name, email address and phone number.</li>
                <li>Contact details and delivery information used during checkout.</li>
                <li>Saved delivery addresses, including recipient, phone, location and instructions.</li>
                <li>Order information, including selected meals, quantities, customer details and delivery details.</li>
                <li>Reservation details such as date, time, guest count, seating preference, occasion and special requests.</li>
                <li>Newsletter and communication preferences.</li>
                <li>Contact form messages, including the subject and message you type.</li>
              </ul>
              <p>
                Profile, cart, wishlist, addresses, saved orders, bookings and settings can be persisted locally as described below. Checkout form values and contact form values are held in the interface while you use those pages; contact messages are cleared after the demo success state and are not stored.
              </p>
            </PolicySection>

            <PolicySection id="privacy-storage" title="How information is stored">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-950">
                <Database className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                <p>
                  The application uses browser <code className="rounded bg-white px-1.5 py-0.5 text-xs font-semibold">localStorage</code> for the records listed below. It does not use a server database for these demo features.
                </p>
              </div>
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full min-w-[36rem] text-left text-sm">
                  <caption className="sr-only">Bukka browser storage keys and stored information</caption>
                  <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-bold">Storage key</th>
                      <th scope="col" className="px-4 py-3 font-bold">Information used by the demo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-600">
                    {storageRecords.map((record) => (
                      <tr key={record.key}>
                        <th scope="row" className="px-4 py-3 align-top font-mono text-xs font-semibold text-emerald-900">
                          {record.key}
                        </th>
                        <td className="px-4 py-3 align-top">{record.data}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                Local storage normally remains available after a page refresh and is associated with the browser and device profile being used, not with a real customer account. Clearing site data or browser storage can remove these demo records. The application safely falls back to empty or default values when stored data is missing or cannot be read.
              </p>
            </PolicySection>

            <PolicySection id="privacy-use" title="How information is used">
              <p>The application uses locally available information only to provide its implemented interface features, including:</p>
              <ul className="list-disc space-y-2 pl-5 marker:text-emerald-700">
                <li>Maintaining cart contents and calculating the current cart subtotal.</li>
                <li>Creating and displaying saved demo order history and order details.</li>
                <li>Creating, displaying, filtering and cancelling eligible demo reservation requests.</li>
                <li>Remembering profile details and saved delivery addresses for future form use.</li>
                <li>Saving wishlist meal selections.</li>
                <li>Maintaining communication preferences in the Settings page.</li>
              </ul>
              <p>
                The application does not use this information for advertising profiles, automated decisions or real restaurant fulfilment.
              </p>
            </PolicySection>

            <PolicySection id="privacy-payments" title="Payments and third parties">
              <p>
                The checkout flow does not collect payment card details, process payments or connect to a payment provider. A completed checkout creates a demo order snapshot in the browser only.
              </p>
              <p>
                Orders and reservation requests are not transmitted to a restaurant or other backend service. No analytics, tracking service or external data provider was identified in the reviewed application code. Local interface assets and icon libraries are part of the frontend project and are not used here as customer data services.
              </p>
            </PolicySection>

            <PolicySection id="privacy-newsletter" title="Newsletter and contact forms">
              <p>
                Newsletter preferences are stored in the <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-semibold">bukka_customer_settings</code> browser key. A reservation also stores its own boolean newsletter consent so that changing your current preference later does not rewrite historical booking records.
              </p>
              <p>
                No newsletter campaign, email delivery service or mailing list provider is connected. The Contact Us form validates your input and displays a demo confirmation, but the message is not delivered to a support team, emailed or saved in localStorage.
              </p>
            </PolicySection>

            <PolicySection id="privacy-retention" title="Data retention and deletion">
              <p>
                Demo records remain in browser storage until a feature removes them, the site data is cleared, the browser storage is cleared, or the storage becomes unavailable. This project does not provide a global account deletion control or a server-side deletion request process.
              </p>
              <p>
                You can clear the demo data through your browser&apos;s site-data or storage settings. Some individual features also provide their own controls, such as removing cart items, removing wishlist items, deleting saved addresses and cancelling eligible pending bookings. These controls do not represent deletion from a real customer account.
              </p>
            </PolicySection>

            <PolicySection id="privacy-children" title="Children&apos;s privacy">
              <p>
                Bukka is a demonstration interface and is not designed as a service for children. Please do not enter personal information unless you understand that it is being used in this browser-based demo and, where applicable, stored in the browser&apos;s local storage.
              </p>
            </PolicySection>

            <PolicySection id="privacy-changes" title="Changes to this policy">
              <p>
                This page may be updated as the Bukka demonstration gains or changes features. The date at the top of the page indicates when this version was last updated. New functionality may change what information is handled, so the policy should be read again after major updates.
              </p>
            </PolicySection>

            <PolicySection id="privacy-contact" title="Contact and questions">
              <p>
                If you have a question about the project, visit the Contact Us page and use the demo enquiry form. The form can show a confirmation for the interaction, but it does not transmit the message to a real support team or inbox.
              </p>
              <Link
                to="/contact"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                Visit Contact Us
              </Link>
            </PolicySection>

            <PolicySection id="privacy-disclaimer" title="Demo disclaimer">
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <p>
                  Bukka is a frontend portfolio project, not a live restaurant ordering service. It does not provide production account security, backend storage, live availability, restaurant notifications, payment processing, email delivery or order fulfilment.
                </p>
              </div>
            </PolicySection>
          </article>

          <div className="mt-6 text-center">
            <a
              href="#privacy-introduction"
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
