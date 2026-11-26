import { ArrowRight, HelpCircle, MessageCircle, Utensils } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/SectionContainer";

const initialFormValues = {
  fullName: "",
  email: "",
  subject: "",
  message: "",
};

const formFields = Object.keys(initialFormValues);

function validateContactForm(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Enter your full name.";
  }

  if (!values.email.trim()) {
    errors.email = "Enter your email address.";
  } else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.subject.trim()) {
    errors.subject = "Enter a subject for your message.";
  } else if (values.subject.trim().length > 120) {
    errors.subject = "Subject must be 120 characters or fewer.";
  }

  if (!values.message.trim()) {
    errors.message = "Enter a message.";
  } else if (values.message.trim().length > 1000) {
    errors.message = "Message must be 1,000 characters or fewer.";
  }

  return errors;
}

function FieldError({ id, message }) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-red-700" role="alert">
      {message}
    </p>
  );
}

function getInputClassName(hasError, extraClass = "") {
  return [
    "mt-2 min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-base text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 motion-reduce:transition-none",
    hasError ? "border-red-400" : "border-gray-200",
    extraClass,
  ].join(" ");
}

function SupportCard({ icon: Icon, title, description, children }) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-emerald-950">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">{description}</p>
          {children}
        </div>
      </div>
    </article>
  );
}

function ContactSuccess({ onSendAnother }) {
  return (
    <div
      className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6"
      role="status"
      aria-live="polite"
    >
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
        Demo message accepted
      </p>
      <h2 className="mt-2 text-2xl font-bold text-emerald-950">
        Thanks for getting in touch.
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-emerald-950/75">
        Your message was accepted by this demo interface, but it has not been delivered to a real restaurant or email inbox.
      </p>
      <button
        type="button"
        onClick={onSendAnother}
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
      >
        Send another message
      </button>
    </div>
  );
}

export default function ContactPage() {
  const [formValues, setFormValues] = useState(initialFormValues);
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: "",
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateContactForm(formValues);

    setErrors(nextErrors);

    const firstErrorField = formFields.find((field) => nextErrors[field]);
    if (firstErrorField) {
      document.getElementById(firstErrorField)?.focus();
      return;
    }

    setFormValues(initialFormValues);
    setErrors({});
    setIsSubmitted(true);
  };

  const handleSendAnother = () => {
    setIsSubmitted(false);
    setFormValues(initialFormValues);
    setErrors({});
  };

  return (
    <section className="bg-gray-50 py-12 sm:py-16 md:py-20">
      <Container>
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Contact Bukka
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-emerald-950 sm:text-5xl">
            We&apos;d love to hear from you.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-gray-600 sm:text-lg">
            Have a question about the menu, your order or a reservation? Send us a message using the form below.
          </p>
          <Link
            to="/faqs"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 transition-colors hover:text-emerald-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          >
            Visit the FAQs
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </header>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)] lg:gap-10">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
                How we can help
              </p>
              <h2 className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl">
                Find the right next step.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                This portfolio demo does not have live phone, email or social support channels. You can use the enquiry form or find guidance in the relevant part of the app.
              </p>
            </div>

            <SupportCard
              icon={MessageCircle}
              title="General enquiries"
              description="Use the form to share a question or suggestion about the Bukka experience."
            />
            <SupportCard
              icon={Utensils}
              title="Order assistance"
              description="Check the FAQs for guidance on the menu, cart, checkout and demo orders."
            >
              <Link
                to="/faqs"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
              >
                Read ordering FAQs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </SupportCard>
            <SupportCard
              icon={HelpCircle}
              title="Reservation questions"
              description="Learn how table requests, pending statuses and booking preferences work in the demo."
            >
              <Link
                to="/faqs"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
              >
                Read reservation FAQs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </SupportCard>
          </div>

          <div
            id="contact-form"
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
          >
            {isSubmitted ? (
              <ContactSuccess onSendAnother={handleSendAnother} />
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-labelledby="contact-form-heading">
                <div className="border-b border-gray-100 pb-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
                    Demo enquiry form
                  </p>
                  <h2 id="contact-form-heading" className="mt-2 text-2xl font-bold text-emerald-950">
                    Send us a message
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">
                    All fields are required. Your message is used only for this demo interaction and is not stored.
                  </p>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-full-name" className="text-sm font-semibold text-gray-800">
                      Full name <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="contact-full-name"
                      name="fullName"
                      type="text"
                      value={formValues.fullName}
                      onChange={handleChange}
                      autoComplete="name"
                      required
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? "contact-full-name-error" : undefined}
                      className={getInputClassName(Boolean(errors.fullName))}
                      placeholder="e.g. Amaka Okafor"
                    />
                    <FieldError id="contact-full-name-error" message={errors.fullName} />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="text-sm font-semibold text-gray-800">
                      Email address <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={formValues.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "contact-email-error" : undefined}
                      className={getInputClassName(Boolean(errors.email))}
                      placeholder="e.g. amaka@example.com"
                    />
                    <FieldError id="contact-email-error" message={errors.email} />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="contact-subject" className="text-sm font-semibold text-gray-800">
                      Subject <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={formValues.subject}
                      onChange={handleChange}
                      required
                      maxLength="120"
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                      className={getInputClassName(Boolean(errors.subject))}
                      placeholder="What can we help with?"
                    />
                    <FieldError id="contact-subject-error" message={errors.subject} />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="contact-message" className="text-sm font-semibold text-gray-800">
                      Message <span className="text-red-700">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      value={formValues.message}
                      onChange={handleChange}
                      required
                      maxLength="1000"
                      rows="6"
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? "contact-message-error" : "contact-message-count"}
                      className={getInputClassName(Boolean(errors.message), "resize-y")}
                      placeholder="Tell us how we can help..."
                    />
                    <div className="mt-1 flex justify-between gap-4 text-xs text-gray-500">
                      <FieldError id="contact-message-error" message={errors.message} />
                      <span id="contact-message-count" className="ml-auto">
                        {formValues.message.length}/1000
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#083324] px-6 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
                >
                  Submit demo enquiry
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>

        <section className="mx-auto mt-12 max-w-4xl rounded-2xl border border-emerald-100 bg-emerald-50 p-6 sm:p-8" aria-labelledby="additional-help-heading">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
                Need help now?
              </p>
              <h2 id="additional-help-heading" className="mt-2 text-2xl font-bold text-emerald-950">
                Explore the rest of Bukka.
              </h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/faqs"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-800 px-5 text-sm font-bold text-emerald-900 transition-colors hover:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                FAQs
              </Link>
              <Link
                to="/menu"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                Menu
              </Link>
              <Link
                to="/book-a-table"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-800 px-5 text-sm font-bold text-emerald-900 transition-colors hover:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              >
                Book a table
              </Link>
            </div>
          </div>
        </section>
      </Container>
    </section>
  );
}
