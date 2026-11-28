import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Breadcrumb from '../../components/common/Breadcrumb.jsx';
import FormInput from '../../components/forms/FormInput.jsx';
import { portalService } from '../../services/portalService.js';
import { emailRules, trimmedMinLengthRule } from '../../utils/validators.js';

const FAQ_ITEMS = [
  {
    question: 'How do I apply for a job or internship on CareerConnect?',
    answer:
      'Create a candidate account, complete your profile and resume details, browse listings on the Find Jobs page, and click Apply Now on any matching opportunity.',
  },
  {
    question: 'Is CareerConnect free for job seekers?',
    answer:
      'Yes. Searching jobs, saving opportunities, building your candidate profile, and tracking application statuses are completely free for job seekers.',
  },
  {
    question: 'How can I track my application status?',
    answer:
      'Sign in to your User Dashboard and open My Applications to view live statuses including Pending, Under Review, Shortlisted, Interview Scheduled, and Accepted.',
  },
  {
    question: 'How do employers get verified on the portal?',
    answer:
      'Portal administrators review company profiles and job postings before publishing them to ensure candidates encounter authentic, verified opportunities.',
  },
];

function ContactPage() {
  const [submittedMessage, setSubmittedMessage] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (data) => {
    setSubmitError('');
    try {
      const created = await portalService.createMessage({
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        subject: data.subject.trim(),
        message: data.message.trim(),
      });
      setSubmittedMessage({
        ...created,
        submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      reset();
    } catch (err) {
      setSubmitError(err.message || 'Unable to send message right now.');
    }
  };

  return (
    <>
      <section className="cc-hero py-5">
        <div className="container">
          <Breadcrumb items={[{ label: 'Contact' }]} />
          <h1 className="display-6 fw-bold mb-2">Contact &amp; Support</h1>
          <p className="lead cc-text-muted mb-0" style={{ maxWidth: '640px' }}>
            Have a question about an application, company verification, or your CareerConnect account? Reach out to our team below.
          </p>
        </div>
      </section>

      <section className="cc-section">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="cc-card p-4 p-md-5 h-100">
                <h2 className="h4 fw-bold mb-3">Get in Touch</h2>
                <p className="cc-text-muted mb-4">
                  Our candidate and employer support specialists respond to inquiries within one business day.
                </p>

                <div className="d-flex flex-column gap-4">
                  <div className="d-flex align-items-start gap-3">
                    <div className="cc-icon-box cc-badge-soft-primary">
                      <i className="bi bi-envelope-fill"></i>
                    </div>
                    <div>
                      <div className="fw-semibold cc-text-strong">Email Us</div>
                      <div className="small cc-text-muted">support@careerconnect.in</div>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <div className="cc-icon-box cc-badge-soft-accent">
                      <i className="bi bi-telephone-fill"></i>
                    </div>
                    <div>
                      <div className="fw-semibold cc-text-strong">Call Support</div>
                      <div className="small cc-text-muted">+91 80 4123 5678 (Mon–Sat, 9:30 AM – 6:30 PM IST)</div>
                    </div>
                  </div>

                  <div className="d-flex align-items-start gap-3">
                    <div className="cc-icon-box cc-badge-soft-success">
                      <i className="bi bi-geo-alt-fill"></i>
                    </div>
                    <div>
                      <div className="fw-semibold cc-text-strong">Headquarters</div>
                      <div className="small cc-text-muted">
                        100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="cc-card p-4 p-md-5">
                <h2 className="h4 fw-bold mb-3">Send Us a Message</h2>

                {submitError && (
                  <div className="alert alert-danger mb-4">{submitError}</div>
                )}

                {submittedMessage && (
                  <div className="alert alert-success d-flex align-items-start justify-content-between gap-2 mb-4">
                    <div>
                      <i className="bi bi-check-circle-fill me-2"></i>
                      Thank you, <strong>{submittedMessage.name}</strong>! Your message regarding{' '}
                      <strong>{submittedMessage.subject}</strong> has been saved at{' '}
                      {submittedMessage.submittedAt}.
                    </div>
                    <button
                      type="button"
                      className="btn-close"
                      aria-label="Close"
                      onClick={() => setSubmittedMessage(null)}
                    ></button>
                  </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <FormInput
                        id="contactName"
                        label="Full Name"
                        placeholder="Enter your full name"
                        required
                        error={errors.name}
                        register={register('name', trimmedMinLengthRule(3, 'Full name'))}
                      />
                    </div>
                    <div className="col-md-6">
                      <FormInput
                        id="contactEmail"
                        type="email"
                        label="Email Address"
                        placeholder="you@example.com"
                        required
                        error={errors.email}
                        register={register('email', emailRules())}
                      />
                    </div>
                  </div>

                  <FormInput
                    id="contactSubject"
                    label="Subject"
                    placeholder="How can we help you?"
                    required
                    error={errors.subject}
                    register={register('subject', trimmedMinLengthRule(3, 'Subject'))}
                  />

                  <FormInput
                    id="contactMessage"
                    as="textarea"
                    rows={5}
                    label="Message"
                    placeholder="Write your question or feedback in detail..."
                    required
                    error={errors.message}
                    register={register('message', trimmedMinLengthRule(15, 'Message'))}
                  />

                  <button
                    type="submit"
                    className="btn btn-primary px-4 py-2"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Sending...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send-fill me-2"></i>
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cc-section cc-section-subtle">
        <div className="container">
          <div className="text-center mx-auto mb-4" style={{ maxWidth: '600px' }}>
            <h2 className="fw-bold mb-2">Frequently Asked Questions</h2>
            <p className="cc-text-muted mb-0">
              Quick answers to common questions from candidates and employers.
            </p>
          </div>

          <div className="mx-auto" style={{ maxWidth: '820px' }}>
            <div className="accordion" id="contactFaqAccordion">
              {FAQ_ITEMS.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div className="accordion-item border mb-3 rounded-3 overflow-hidden" key={faq.question}>
                    <h3 className="accordion-header">
                      <button
                        type="button"
                        className={`accordion-button fw-semibold ${isOpen ? '' : 'collapsed'}`}
                        onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                        aria-expanded={isOpen}
                      >
                        {faq.question}
                      </button>
                    </h3>
                    <div className={`accordion-collapse collapse ${isOpen ? 'show' : ''}`}>
                      <div className="accordion-body cc-text-muted">{faq.answer}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default ContactPage;
