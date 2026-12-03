import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Icon } from '@iconify/react';
import { Link, useSearchParams } from 'react-router-dom';
import Seo from '../components/seo/Seo';
import { PROJECTS, SITE, whatsappLink } from '../constants';
import { PAGE_META } from '../seo/meta';

const steps = [
  {
    id: 'needs',
    question: 'What are you looking to build?',
    options: [
      { id: 'web', label: 'Web Application', icon: '⬡', desc: 'Custom platforms & dashboards' },
      { id: 'wa', label: 'WhatsApp Automation', icon: '◎', desc: 'AI-powered chat flows' },
      { id: 'sms', label: 'SMS Campaign', icon: '◈', desc: 'Large scale messaging' },
      { id: 'maint', label: 'Maintenance Retainer', icon: '⬔', desc: 'Ongoing support' },
      { id: 'unknown', label: 'Not sure yet', icon: '◌', desc: 'Let\'s figure it out' },
    ]
  },
  {
    id: 'budget',
    question: 'What\'s your approximate budget?',
    options: [
      { id: 'b1', label: 'Under ₦100k' },
      { id: 'b2', label: '₦100k – ₦300k' },
      { id: 'b3', label: '₦300k – ₦600k' },
      { id: 'b4', label: '₦600k – ₦1.5M' },
      { id: 'b5', label: 'Above ₦1.5M' },
    ]
  },
  {
    id: 'timeline',
    question: 'When do you need this?',
    options: [
      { id: 'asap', label: 'As soon as possible' },
      { id: '1m', label: 'Within 1 month' },
      { id: '3m', label: '1–3 months' },
      { id: 'later', label: 'No fixed deadline' },
    ]
  }
];

export default function Contact() {
  // Visitors can arrive from a case study (?ref=<project id>) or a service (?service=<option id>).
  const [params] = useSearchParams();
  const refProject = PROJECTS.find((project) => project.id === params.get('ref'));
  const preselected = steps[0].options.find((option) => option.id === params.get('service'));
  const context = refProject
    ? `Came from the ${refProject.name} case study`
    : preselected
      ? `Came from the ${preselected.label} service`
      : '';

  const [currentStep, setCurrentStep] = useState(preselected ? 1 : 0);
  const [answers, setAnswers] = useState<Record<string, string>>(preselected ? { needs: preselected.id } : {});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [details, setDetails] = useState({ name: '', email: '', phone: '', message: '' });
  const [honeypot, setHoneypot] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const labelFor = (stepId: string) => {
    const step = steps.find((s) => s.id === stepId);
    return step?.options.find((o) => o.id === answers[stepId])?.label ?? '';
  };

  const handleOptionSelect = (stepId: string, optionId: string) => {
    setAnswers({ ...answers, [stepId]: optionId });
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setCurrentStep(steps.length); // Final details step
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: details.name,
          email: details.email,
          phone: details.phone,
          message: details.message,
          needs: labelFor('needs'),
          budget: labelFor('budget'),
          timeline: labelFor('timeline'),
          context,
          website: honeypot,
        }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null) as { error?: string } | null;
        throw new Error(result?.error ?? 'send_failed');
      }

      setIsSuccess(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error && error.message === 'rate_limited'
          ? 'Too many attempts from this connection. Please wait a few minutes, or reach us on WhatsApp.'
          : error instanceof Error && error.message === 'invalid_input'
            ? 'Please enter your name, a valid email address, and a message of at least 5 characters.'
          : 'Your message could not be sent. Please try again, or reach us directly on WhatsApp or by email.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const progress = ((currentStep + 1) / (steps.length + 1)) * 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-bg-base pt-36 pb-32 md:pt-40"
    >
      <Seo {...PAGE_META.contact} />
      <div className="max-w-[1180px] mx-auto px-6 lg:px-10">
        <header className="mb-14 space-y-6 md:mb-20">
          <p className="eyebrow">Contact</p>
          <h1 className="text-5xl md:text-7xl text-text-primary font-display leading-[0.92]">
            Let's talk about<br />what you're building.
          </h1>
          <p className="text-text-secondary max-w-md">
            Three quick questions, then your details. We reply within 24 hours to book a short call, then send a written proposal within 48 hours of it.
          </p>
          <p className="text-sm text-text-secondary">
            Prefer to chat?{' '}
            <a
              href={whatsappLink(refProject ? `Hi LycanForge, I saw ${refProject.name} on your site and I'd like something similar.` : undefined)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent underline-offset-4 hover:underline"
            >
              Message us on WhatsApp →
            </a>
          </p>
          {refProject && (
            <p className="inline-flex items-center gap-2 rounded-full border border-bg-border bg-bg-surface px-4 py-2 text-sm text-text-secondary">
              Enquiring about something like <span className="font-medium text-text-primary">{refProject.name}</span>
            </p>
          )}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-24 items-start">
          {/* Multi-step Flow */}
          <div className="space-y-12">
            {!isSuccess ? (
              <div className="space-y-12">
                {/* Progress bar */}
                <div className="space-y-4">
                  <div className="w-full h-px bg-bg-border relative">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="absolute inset-y-0 left-0 bg-accent"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-text-muted">
                      Step {Math.min(currentStep + 1, steps.length + 1)} of {steps.length + 1}
                    </p>
                    {currentStep > 0 && (
                      <button
                        type="button"
                        onClick={() => setCurrentStep(currentStep - 1)}
                        className="min-h-11 rounded-full px-3 text-sm text-text-secondary hover:text-text-primary"
                      >
                        ← Back
                      </button>
                    )}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {currentStep < steps.length ? (
                    <motion.div
                      key={steps[currentStep].id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-8"
                    >
                      <h2 className="text-2xl md:text-3xl text-text-primary font-display">
                        {steps[currentStep].question}
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {steps[currentStep].options.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={answers[steps[currentStep].id] === opt.id}
                            onClick={() => handleOptionSelect(steps[currentStep].id, opt.id)}
                            className={cn(
                              "text-left p-6 rounded-[14px] bg-bg-surface border border-bg-border transition-all hover:bg-bg-raised group",
                              answers[steps[currentStep].id] === opt.id && "border-accent bg-accent-glow shadow-[0_0_20px_var(--color-accent-glow)]"
                            )}
                          >
                            <div className="flex items-start gap-4">
                              {opt.icon && <span className="text-2xl text-accent" aria-hidden="true">{opt.icon}</span>}
                              <div>
                                <p className="text-text-primary font-medium">{opt.label}</p>
                                {opt.desc && <p className="text-xs text-text-muted mt-1">{opt.desc}</p>}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="final-details"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-10"
                    >
                       <h2 className="text-2xl md:text-3xl text-text-primary font-display">
                        Tell us more + Your details
                      </h2>

                      <form onSubmit={handleSubmit} className="space-y-6">
                        <textarea
                          required
                          aria-label="Project details"
                          name="message"
                          placeholder="Tell us what you're building. The more specific you are, the faster we can give you a useful response."
                          value={details.message}
                          onChange={(e) => setDetails({ ...details, message: e.target.value })}
                          className="w-full bg-bg-surface border border-bg-border rounded-xl p-5 min-h-[160px] text-text-primary focus:border-accent outline-none transition-colors"
                        />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <input
                            required
                            type="text"
                            name="name"
                            autoComplete="name"
                            aria-label="Full name"
                            placeholder="Full Name"
                            value={details.name}
                            onChange={(e) => setDetails({ ...details, name: e.target.value })}
                            className="bg-bg-surface border border-bg-border rounded-xl px-5 py-4 text-text-primary focus:border-accent outline-none"
                          />
                          <input
                            required
                            type="email"
                            name="email"
                            autoComplete="email"
                            aria-label="Email address"
                            placeholder="Email Address"
                            value={details.email}
                            onChange={(e) => setDetails({ ...details, email: e.target.value })}
                            className="bg-bg-surface border border-bg-border rounded-xl px-5 py-4 text-text-primary focus:border-accent outline-none"
                          />
                          <input
                            required
                            type="tel"
                            name="phone"
                            autoComplete="tel"
                            aria-label="Phone or WhatsApp number"
                            placeholder="Phone / WhatsApp"
                            value={details.phone}
                            onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                            className="bg-bg-surface border border-bg-border rounded-xl px-5 py-4 text-text-primary focus:border-accent outline-none"
                          />
                        </div>

                        {/* Honeypot: hidden from people, tempting to bots */}
                        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                          <label>
                            Website
                            <input
                              type="text"
                              name="website"
                              tabIndex={-1}
                              autoComplete="off"
                              value={honeypot}
                              onChange={(e) => setHoneypot(e.target.value)}
                            />
                          </label>
                        </div>

                        {submitError && (
                          <div role="alert" className="rounded-xl border border-bg-border bg-bg-surface p-4 text-sm text-text-secondary">
                            <p>{submitError}</p>
                            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">Message on WhatsApp</a>
                              <a href={`mailto:${SITE.email}`} className="text-accent hover:underline">{SITE.email}</a>
                            </p>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="cta-pill w-full flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                          {isSubmitting ? (
                            <Icon icon="material-symbols:progress-activity" className="animate-spin w-5 h-5" />
                          ) : (
                            <>Send Message <Icon icon="material-symbols:send-rounded" className="w-[18px] h-[18px]" /></>
                          )}
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-20 space-y-8"
              >
                <div className="w-20 h-20 bg-accent/20 text-accent rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_40px_var(--color-accent-glow)]">
                  <Icon icon="material-symbols:check-circle-rounded" className="w-12 h-12" />
                </div>
                <h2 className="text-3xl text-text-primary font-display">Message received.</h2>
                <div className="space-y-4">
                  <p className="text-text-secondary">
                    We'll come back to you within 24 hours at <span className="text-text-primary font-medium">{details.email}</span>.
                  </p>
                  <p className="text-text-secondary">
                    While you wait — here's our latest work.
                  </p>
                </div>
                <div className="pt-8">
                  <Link to="/work" className="text-accent hover:underline inline-flex items-center gap-2">
                    → View our projects
                  </Link>
                </div>
              </motion.div>
            )}
          </div>

          {/* Contact Details Sticky */}
          <aside className="space-y-12 pl-0 lg:sticky lg:top-32 lg:pl-12">
            <div className="space-y-8">
              <div className="space-y-2">
                <p className="eyebrow">Direct contact</p>
                <div className="flex flex-col gap-2">
                  <a href={`mailto:${SITE.email}`} className="text-text-secondary hover:text-text-primary transition-colors flex min-h-11 items-center justify-between group">
                    {SITE.email} <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  </a>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-dim transition-colors flex min-h-11 items-center justify-between group">
                    Message on WhatsApp <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <p className="eyebrow">Based in</p>
                <p className="text-text-secondary leading-relaxed">
                  Yola, Adamawa State<br />Nigeria
                </p>
              </div>

              <div className="space-y-2">
                <p className="eyebrow">Legal</p>
                <p className="text-text-secondary leading-normal text-sm">
                  LycanForge — Trading name of Lycan Technical and Engineering Services<br />
                  CAC Reg: 9364181
                </p>
              </div>

              <div className="bg-bg-surface border border-bg-border p-6 rounded-xl space-y-3">
                 <p className="eyebrow">Response</p>
                 <p className="text-xs text-text-secondary leading-relaxed">
                   We respond to all enquiries within 24 hours on business days.
                 </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </motion.div>
  );
}
