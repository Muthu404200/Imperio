"use client";

import * as React from "react";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { SectionTitle } from "@/components/common/section-title";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSent, setIsSent] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSent(true);
    }, 1500);
  };

  const inputClass = "w-full bg-dark-gray/50 border border-white/10 rounded-sm px-4 py-3 focus:outline-none focus:border-accent text-sm tracking-wide transition-colors placeholder:text-gray-600";
  const labelClass = "block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2";

  return (
    <div className="container mx-auto px-4 lg:px-8 py-32">
      <Breadcrumb items={[{ label: "Contact Us" }]} />
      
      <SectionTitle 
        title="Get in Touch" 
        subtitle="We are here to assist you with any inquiries regarding our collections, your order, or general feedback." 
        align="left"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mt-16">
        {/* Contact Form */}
        <div>
          <h2 className="text-2xl font-serif font-bold uppercase tracking-wider mb-8">Send a Message</h2>
          
          {isSent ? (
            <div className="bg-accent/10 border border-accent p-8 rounded-sm text-center">
              <h3 className="text-xl font-serif font-bold text-accent mb-4">Message Received</h3>
              <p className="text-gray-400">Thank you for reaching out. A member of our concierge team will respond within 24 hours.</p>
              <Button onClick={() => setIsSent(false)} variant="outline" className="mt-8 border-accent text-accent hover:bg-accent hover:text-primary">Send Another</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>First Name</label>
                  <input type="text" required className={inputClass} placeholder="First name" />
                </div>
                <div>
                  <label className={labelClass}>Last Name</label>
                  <input type="text" required className={inputClass} placeholder="Last name" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Email Address</label>
                <input type="email" required className={inputClass} placeholder="Enter your email" />
              </div>
              <div>
                <label className={labelClass}>Subject</label>
                <select className={inputClass}>
                  <option>Order Inquiry</option>
                  <option>Product Information</option>
                  <option>Returns & Exchanges</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Message</label>
                <textarea required rows={6} className={inputClass} placeholder="How can we help you?" />
              </div>
              <Button type="submit" size="lg" className="w-full sm:w-auto px-12" isLoading={isSubmitting}>
                Send Message
              </Button>
            </form>
          )}
        </div>

        {/* Contact Information & Map placeholder */}
        <div className="space-y-12">
          <div>
            <h2 className="text-2xl font-serif font-bold uppercase tracking-wider mb-8">Our Ateliers</h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <MapPin className="w-6 h-6 text-accent shrink-0" />
                <div>
                  <h4 className="font-semibold uppercase tracking-wider text-sm mb-2">Chennai Flagship (Tamil Nadu)</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">123 Anna Salai, Thousand Lights<br />Chennai, Tamil Nadu 600006<br />India</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Phone className="w-6 h-6 text-accent shrink-0" />
                <div>
                  <h4 className="font-semibold uppercase tracking-wider text-sm mb-2">Telephone</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">+91 44 2852 1234<br />Toll-free within India</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Mail className="w-6 h-6 text-accent shrink-0" />
                <div>
                  <h4 className="font-semibold uppercase tracking-wider text-sm mb-2">Email</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">concierge@luxefashion.in</p>
                </div>
              </div>
              <div className="flex gap-4">
                <Clock className="w-6 h-6 text-accent shrink-0" />
                <div>
                  <h4 className="font-semibold uppercase tracking-wider text-sm mb-2">Hours of Operation</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">Monday - Saturday: 10:00 AM - 8:00 PM IST<br />Sunday: Closed</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="aspect-[16/9] w-full bg-dark-gray rounded-sm overflow-hidden flex items-center justify-center border border-white/10">
            {/* Map Placeholder */}
            <div className="text-center">
              <MapPin className="w-8 h-8 text-gray-500 mx-auto mb-2" />
              <span className="text-sm uppercase tracking-widest text-gray-500">Google Map Integration</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
