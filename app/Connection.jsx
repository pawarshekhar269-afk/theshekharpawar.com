const whatsappNumber = "919899693132";

const purposes = [
  "Performance Marketing",
  "Brand Growth & Strategy",
  "E-commerce Growth",
  "Lead Generation",
  "Digital Marketing Consultation",
  "Marketing Audit",
  "Long-Term Brand Collaboration",
  "New Project Enquiry",
  "Portfolio & Case Study Enquiry",
  "Other Business Requirements",
];

export function conversationLink(data) {
  const value = name => data.get(name)?.trim() || "Not provided";
  const message = `Hi Shekhar,

I've explored your portfolio and would like to discuss a potential business opportunity.

Name: ${value("name")}
Email: ${value("email")}
Phone: ${value("phone")}
Brand / Company: ${value("company")}
Website: ${value("website")}
Nature of Enquiry: ${value("purpose")}
Requirements: ${value("message")}

Looking forward to discussing this further.`;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function startConversation(event) {
  event.preventDefault();
  const form = event.currentTarget;
  for (const field of form.querySelectorAll("[required]")) {
    if (!field.value.trim()) {
      field.setCustomValidity("Please complete this field.");
      field.reportValidity();
      return;
    }
  }
  window.location.assign(conversationLink(new FormData(form)));
}

export default function Connection() {
  return <section className="connection" aria-labelledby="connection-title">
    <div className="connection-inner">
      <div className="connection-copy">
        <p className="connection-label">YOUR BRAND. THE NEXT SUCCESS STORY.</p>
        <h2 id="connection-title">Let's Work Together<span>.</span></h2>
        <p>Have a brand to grow, a business to scale or a project in mind? Let's explore how we can work together and turn your ambitions into measurable results.</p>
        <p className="connection-location">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20M4 6.5Q12 10 20 6.5M4 17.5Q12 14 20 17.5"/>
          </svg>
          Based in New Delhi, India. Open to conversations worldwide.
        </p>
      </div>
      <form onSubmit={startConversation} onInput={e=>e.target.setCustomValidity("")}>
        <label>Full Name<input name="name" autoComplete="name" required /></label>
        <label>Email Address<input type="email" name="email" autoComplete="email" required /></label>
        <label>Phone Number<input name="phone" type="tel" autoComplete="tel" required /></label>
        <label>Brand / Company Name<input name="company" autoComplete="organization" required /></label>
        <label className="connection-wide">Website URL <span>(Optional)</span><input name="website" type="url" autoComplete="url" /></label>
        <label className="connection-wide">Nature of Enquiry
          <select required name="purpose" defaultValue="">
            <option disabled value="">Select an enquiry type</option>
            {purposes.map(purpose=><option key={purpose}>{purpose}</option>)}
          </select>
        </label>
        <label className="connection-wide">Tell Me About Your Requirements
          <textarea name="message" rows={4} required />
        </label>
        <div className="connection-wide connection-action">
          <button type="submit">Let's Discuss Your Brand <span aria-hidden="true">↗</span></button>
          <small>Review and send in WhatsApp</small>
        </div>
      </form>
    </div>
    <p className="portfolio-ending">Always a Beginning.</p>
  </section>;
}
