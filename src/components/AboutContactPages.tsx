import React, { useState } from 'react';
import { Building2, CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useStore } from '../context/StoreContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export const AboutPage: React.FC = () => {
  const { companyProfile, navigate } = useStore();

  return (
    <div className="bg-[#FAF9FC] min-h-screen">
      <section className="bg-white border-b border-[#E6DDF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
          <p className="text-xs uppercase tracking-[0.16em] text-[#3B0A6E] font-semibold">
            About 1704 Avenue &amp; 1704 Crafted
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#14111A] max-w-3xl leading-tight">
            One unified house for commercial printing, packaging &amp; luxury event craft.
          </h1>
          <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
            1704 Avenue serves organizations across corporate branding, large-format signage, promotional gifts, retail packaging, and food-safe packaging—while its integrated luxury subsidiary, 1704 Crafted, brings bespoke invitations, guest access control, reception stationery, and asoebi packaging to life.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E6DDF2] rounded-2xl p-8 space-y-3">
            <p className="text-xs uppercase tracking-[0.14em] text-[#3B0A6E] font-semibold">Our Mission</p>
            <p className="text-base text-[#14111A] leading-relaxed">{companyProfile.mission}</p>
          </div>
          <div className="bg-white border border-[#E6DDF2] rounded-2xl p-8 space-y-3">
            <p className="text-xs uppercase tracking-[0.14em] text-[#8C6D23] font-semibold">Our Vision</p>
            <p className="text-base text-[#14111A] leading-relaxed">{companyProfile.vision}</p>
          </div>
        </div>

        {/* Core Values & Industries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E6DDF2] rounded-2xl p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#14111A]">Core Values</h2>
            <ul className="divide-y divide-slate-100">
              {companyProfile.coreValues.map((val, i) => (
                <li key={val} className="py-3 flex items-center gap-4 text-sm text-[#14111A]">
                  <span className="font-mono text-xs text-[#3B0A6E] font-semibold">0{i + 1}.</span>
                  <span className="font-medium">{val}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#E6DDF2] rounded-2xl p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#14111A]">Industries Served</h2>
            <ul className="divide-y divide-slate-100">
              {companyProfile.industriesServed.map((ind) => (
                <li key={ind} className="py-3 flex items-center gap-3 text-sm text-slate-700">
                  <Building2 className="w-4 h-4 text-[#3B0A6E] shrink-0" />
                  <span>{ind}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Corporate Clients (populated authentically from Admin Company Profile settings) */}
        {companyProfile.corporateClients.length > 0 && (
          <div className="bg-white border border-[#E6DDF2] rounded-2xl p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#14111A]">Corporate Clients</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {companyProfile.corporateClients.map((client) => (
                <div
                  key={client}
                  className="p-4 rounded-xl bg-[#FAF9FC] border border-[#E6DDF2] text-sm font-medium text-[#14111A]"
                >
                  {client}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="px-6 py-3 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] cursor-pointer"
          >
            Browse Unified Catalog
          </button>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="px-6 py-3 border border-[#E6DDF2] bg-white text-[#14111A] text-sm font-semibold rounded-lg hover:bg-[#FAF9FC] cursor-pointer"
          >
            Contact Our Team
          </button>
        </div>
      </section>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { companyProfile, notify } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const id = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'inquiries', id), {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim(),
        message: message.trim(),
        status: 'new',
        createdAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `inquiries/${id}`));

      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      notify('Your message has been received by 1704 Avenue.', 'success');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#FAF9FC] min-h-screen py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.16em] text-[#3B0A6E] font-semibold">Contact Desk</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14111A]">
              Speak with 1704 Avenue &amp; 1704 Crafted
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Reach out for press specifications, sample kit requests, corporate tenders, or bespoke 1704 Crafted event consultations.
            </p>
          </div>

          <div className="bg-white border border-[#E6DDF2] rounded-2xl p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#3B0A6E] shrink-0 mt-1" />
              <div>
                <span className="text-xs text-slate-500 block">Call or WhatsApp</span>
                <div className="font-medium text-[#14111A] space-y-1">
                  <a className="block hover:text-[#3B0A6E]" href="tel:+2348091475555">+234 809 147 5555</a>
                  <a className="block hover:text-[#3B0A6E]" href="tel:+2348065455555">+234 806 545 5555</a>
                  <a className="block hover:text-[#3B0A6E]" href="tel:+2349111475555">+234 911 147 5555</a>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#3B0A6E] shrink-0 mt-1" />
              <div>
                <span className="text-xs text-slate-500 block">Office Address</span>
                <span className="font-medium text-[#14111A]">17 Shipeolu Street, Onipanu, Lagos.</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Building2 className="w-4 h-4 text-[#3B0A6E] shrink-0 mt-1" />
              <div>
                <span className="text-xs text-slate-500 block">Website</span>
                <a href="https://www.1704avenue.com" target="_blank" rel="noreferrer" className="font-medium text-[#3B0A6E] hover:underline">www.1704avenue.com</a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-[#3B0A6E] font-bold shrink-0 mt-0.5">◎</span>
              <div>
                <span className="text-xs text-slate-500 block">Instagram</span>
                <a href="https://www.instagram.com/1704avenue/" target="_blank" rel="noreferrer" className="font-medium text-[#3B0A6E] hover:underline">@1704avenue</a>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E6DDF2] rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-2xl font-semibold text-[#14111A]">Send an Inquiry</h2>

          {sent && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-sm text-emerald-800">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Inquiry submitted. Our client desk will respond promptly.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone (Optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Sample kit or 1704 Crafted consultation"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Message</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6DDF2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B0A6E]"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="px-6 py-3 bg-[#3B0A6E] text-white text-sm font-semibold rounded-lg hover:bg-[#27054B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
