"use client";
import { useState } from "react";
import { validateContact } from "@/lib/contactValidation";
import { motion } from "framer-motion";
import { Send, Loader2, CheckCircle } from "lucide-react";

const PRIMARY = "rgb(var(--primary))";
const PRIMARY_LIGHT = "rgb(var(--primary) / 0.6)";
const PRIMARY_DARK = "rgb(var(--primary) / 0.3)";
const PRIMARY_GLOW = "rgb(var(--primary) / 0.5)";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    website: "",
    business: "",
    automation: "",
    projectSize: "",
    timeline: "",
    interest: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const form = e.currentTarget;
    const { values, errors: nextErrors } = validateContact(formData);
    setSubmitError("");
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      (form.elements.namedItem(firstError) as HTMLElement | null)?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "We couldn’t send your request. Please try again or email contact@axstudios.tech.");
      }
      setIsSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-3xl p-12 text-center"
        style={{
          border: `1px solid ${PRIMARY_LIGHT}`,
          boxShadow: `0 0 40px ${PRIMARY_GLOW}`,
        }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="mx-auto mb-6 w-20 h-20 flex items-center justify-center rounded-full"
          style={{
            background: PRIMARY_DARK,
            border: `2px solid ${PRIMARY}`,
          }}
        >
          <CheckCircle className="w-10 h-10" style={{ color: "rgb(var(--accent-text))" }} />
        </motion.div>
        <h2 className="text-2xl font-bold mb-4 text-white">Request Sent!</h2>
        <p className="text-white/60 mb-6">
          Thank you for reaching out. We&apos;ll get back to you shortly.
        </p>
        <button
          onClick={() => {
            setIsSubmitted(false);
            setFormData({
              name: "",
              company: "",
              email: "",
              phone: "",
              website: "",
              business: "",
              automation: "",
              projectSize: "",
              timeline: "",
              interest: "",
            });
          }}
          className="transition-colors"
          style={{ color: "rgb(var(--accent-text))" }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "rgb(var(--foreground))")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "rgb(var(--accent-text))")}
        >
          Send another request
        </button>
      </motion.div>
    );
  }

  return (
    <motion.form
      noValidate
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="glass rounded-3xl p-5 sm:p-8 space-y-6"
      style={{ border: `1px solid ${PRIMARY_DARK}` }}
    >
      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="name" className="block text-sm mb-2 text-secondary-text">
            Name *
          </label>
          <input
            type="text"
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`w-full px-4 py-3 rounded-lg bg-field/50 border ${
              errors.name ? "border-red-500" : "border-line"
            } focus:outline-none focus:ring-1 transition-colors text-foreground placeholder:text-muted`}
            style={
              {
                borderColor: errors.name ? undefined : PRIMARY_DARK,
                "--tw-ring-color": PRIMARY,
              } as React.CSSProperties
            }
            onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
            onBlur={(e) => (e.target.style.borderColor = PRIMARY_DARK)}
            placeholder="John Doe"
          />
          {errors.name && (
            <p id="name-error" className="text-sm text-red-300 mt-1">{errors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="company" className="block text-sm mb-2 text-secondary-text">
            Company
          </label>
          <input
            type="text"
            id="company"
            aria-invalid={Boolean(errors.company)}
            aria-describedby={errors.company ? "company-error" : undefined}
            name="company"
            value={formData.company}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg bg-field/50 border border-line focus:outline-none focus:ring-1 transition-colors text-foreground placeholder:text-muted"
            style={{ borderColor: PRIMARY_DARK }}
            onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
            onBlur={(e) => (e.target.style.borderColor = PRIMARY_DARK)}
            placeholder="Company Inc."
          />
          {errors.company && (
            <p id="company-error" className="mt-1 text-sm text-red-300">{errors.company}</p>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label htmlFor="email" className="block text-sm mb-2 text-secondary-text">
            Email *
          </label>
          <input
            type="email"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`w-full px-4 py-3 rounded-lg bg-field/50 border ${
              errors.email ? "border-red-500" : "border-line"
            } focus:outline-none focus:ring-1 transition-colors text-foreground placeholder:text-muted`}
            style={{ borderColor: errors.email ? undefined : PRIMARY_DARK }}
            onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
            onBlur={(e) => (e.target.style.borderColor = PRIMARY_DARK)}
            placeholder="john@company.com"
          />
          {errors.email && (
            <p id="email-error" className="text-sm text-red-300 mt-1">{errors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm mb-2 text-secondary-text">
            Phone (optional)
          </label>
          <input
            type="tel"
            id="phone"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg bg-field/50 border border-line focus:outline-none focus:ring-1 transition-colors text-foreground placeholder:text-muted"
            style={{ borderColor: PRIMARY_DARK }}
            onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
            onBlur={(e) => (e.target.style.borderColor = PRIMARY_DARK)}
            placeholder="+1 (555) 123-4567"
          />
          {errors.phone && (
            <p id="phone-error" className="mt-1 text-sm text-red-300">{errors.phone}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="website" className="block text-sm mb-2 text-secondary-text">
          Website (optional)
        </label>
        <input
          type="url"
          id="website"
          aria-invalid={Boolean(errors.website)}
          aria-describedby={errors.website ? "website-error" : undefined}
          name="website"
          value={formData.website}
          onChange={handleChange}
          className="w-full px-4 py-3 rounded-lg bg-field/50 border border-line focus:outline-none focus:ring-1 transition-colors text-foreground placeholder:text-muted"
          style={{ borderColor: PRIMARY_DARK }}
          onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
          onBlur={(e) => (e.target.style.borderColor = PRIMARY_DARK)}
          placeholder="https://company.com"
        />
        {errors.website && (
          <p id="website-error" className="mt-1 text-sm text-red-300">{errors.website}</p>
        )}
      </div>

      <div>
        <label htmlFor="business" className="block text-sm mb-2 text-secondary-text">
          What does your business do? (optional)
        </label>
        <textarea
          id="business"
          aria-invalid={Boolean(errors.business)}
          aria-describedby={errors.business ? "business-error" : undefined}
          name="business"
          value={formData.business}
          onChange={handleChange}
          rows={3}
          className="w-full rounded-lg border border-line bg-field/50 px-4 py-3 text-foreground transition-colors placeholder:text-muted focus:outline-none focus:ring-1 resize-none"
          style={{ borderColor: PRIMARY_DARK, "--tw-ring-color": PRIMARY } as React.CSSProperties}
          onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
          onBlur={(e) => (e.target.style.borderColor = PRIMARY_DARK)}
          placeholder="We provide..."
        />
        {errors.business && (
          <p id="business-error" className="mt-1 text-sm text-red-300">{errors.business}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="automation"
          className="block text-sm mb-2 text-secondary-text"
        >
          What would you like to automate? (optional)
        </label>
        <textarea
          id="automation"
          aria-invalid={Boolean(errors.automation)}
          aria-describedby={errors.automation ? "automation-error" : undefined}
          name="automation"
          value={formData.automation}
          onChange={handleChange}
          rows={3}
          className="w-full rounded-lg border border-line bg-field/50 px-4 py-3 text-foreground transition-colors placeholder:text-muted focus:outline-none focus:ring-1 resize-none"
          style={{ borderColor: PRIMARY_DARK, "--tw-ring-color": PRIMARY } as React.CSSProperties}
          onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
          onBlur={(e) => (e.target.style.borderColor = PRIMARY_DARK)}
          placeholder="We want to automate..."
        />
        {errors.automation && (
          <p id="automation-error" className="mt-1 text-sm text-red-300">{errors.automation}</p>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="interest"
            className="block text-sm mb-2 text-secondary-text"
          >
            What are you interested in?
          </label>
          <select
            id="interest"
            name="interest"
            value={formData.interest}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg bg-field/50 border border-line focus:outline-none focus:ring-1 transition-colors text-foreground"
            style={{ borderColor: PRIMARY_DARK }}
            onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
            onBlur={(e) => (e.target.style.borderColor = PRIMARY_DARK)}
          >
            <option value="">Select option</option>
            <option value="ai-cost-optimization">AI Cost &amp; Performance Optimization</option>
            <option value="ai-automation">AI Automation</option>
            <option value="ai-agents">AI Agents</option>
            <option value="ai-web-applications">AI Web Applications</option>
            <option value="ai-saas-development">
              Custom AI & SaaS Development
            </option>
            <option value="ai-automation-audit">
              AI Strategy & Automation Audit
            </option>
            <option value="ai-consultancy">AI Consultancy</option>
            <option value="ai-integration">AI Integration</option>
            <option value="ai-maintenance">AI Systems Maintenance</option>
            <option value="chrome-extensions">Chrome Extensions</option>
            <option value="mvp-development">MVP Development</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="projectSize"
            className="block text-sm mb-2 text-secondary-text"
          >
            Estimated project size
          </label>
          <select
            id="projectSize"
            name="projectSize"
            value={formData.projectSize}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg bg-field/50 border border-line focus:outline-none focus:ring-1 transition-colors text-foreground"
            style={{ borderColor: PRIMARY_DARK }}
            onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
            onBlur={(e) => (e.target.style.borderColor = PRIMARY_DARK)}
          >
            <option value="">Select size</option>
            <option value="small">Small (1-2 weeks)</option>
            <option value="medium">Medium (2-4 weeks)</option>
            <option value="large">Large (1-3 months)</option>
            <option value="enterprise">Enterprise (3+ months)</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="timeline" className="block text-sm mb-2 text-secondary-text">
          Preferred timeline
        </label>
        <select
          id="timeline"
          name="timeline"
          value={formData.timeline}
          onChange={handleChange}
          className="w-full px-4 py-3 rounded-lg bg-field/50 border border-line focus:outline-none focus:ring-1 transition-colors text-foreground"
          style={{ borderColor: PRIMARY_DARK }}
          onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
          onBlur={(e) => (e.target.style.borderColor = PRIMARY_DARK)}
        >
          <option value="">Select timeline</option>
          <option value="immediate">Immediately</option>
          <option value="1-month">Within 1 month</option>
          <option value="3-months">Within 3 months</option>
          <option value="flexible">Flexible</option>
        </select>
      </div>

      {submitError && <p role="alert" className="text-sm text-red-300">{submitError}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full px-6 py-4 rounded-full text-white font-medium transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        style={{
          backgroundColor: PRIMARY,
          boxShadow: `0 10px 30px ${PRIMARY_GLOW}`,
        }}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            Send Request
            <Send className="w-5 h-5" />
          </>
        )}
      </button>
    </motion.form>
  );
}
