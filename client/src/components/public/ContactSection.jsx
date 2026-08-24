import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { portfolioService } from '../../services/portfolioService.js';
import { Card } from '../common/Card.jsx';
import { Button } from '../common/Button.jsx';
import { Input } from '../common/Input.jsx';
import { Badge } from '../common/Badge.jsx';
import { 
  HiOutlineMail, 
  HiOutlineLocationMarker, 
  HiOutlinePhone, 
  HiOutlinePaperAirplane,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle
} from 'react-icons/hi';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { ensureAbsoluteUrl } from '../../utils/urlHelper.js';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(3, 'Subject must be at least 3 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export const ContactSection = ({ profile }) => {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (formData) => {
    setServerError('');
    try {
      await portfolioService.submitMessage(formData);
      setSubmitted(true);
      reset();
    } catch (err) {
      console.error(err);
      setServerError(
        err.message || 'Failed to deliver message. Please reach out directly via email.'
      );
    }
  };

  return (
    <section id="contact" className="py-20 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="space-y-2 text-center max-w-3xl mx-auto">
          <Badge variant="primary">Direct Communication</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Get In <span className="gradient-text">Touch</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Open for software engineering roles, applied AI research opportunities, and collaborations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Info & Channels */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="p-6 sm:p-8 space-y-6 bg-slate-900/60 border-slate-800">
              <h3 className="text-lg font-bold text-slate-100">
                Contact Coordinates
              </h3>

              <div className="space-y-4">
                {profile?.email && (
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
                      <HiOutlineMail className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-400 block">Direct Email</span>
                      <a
                        href={`mailto:${profile.email}`}
                        className="text-sm font-bold text-slate-200 hover:text-blue-400 transition-colors font-mono"
                      >
                        {profile.email}
                      </a>
                    </div>
                  </div>
                )}

                {profile?.phone && (
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shrink-0">
                      <HiOutlinePhone className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-400 block">Phone</span>
                      <span className="text-sm font-bold text-slate-200 font-mono">
                        {profile.phone}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                    <HiOutlineLocationMarker className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400 block">Location</span>
                    <span className="text-sm font-bold text-slate-200">
                      {profile?.location || 'Kota, Rajasthan / Agra, UP'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Social Channels */}
              <div className="pt-6 border-t border-slate-800/80 space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Connect on Platforms
                </span>
                <div className="flex items-center gap-2.5">
                  {profile?.socialLinks?.github && (
                    <a
                      href={ensureAbsoluteUrl(profile.socialLinks.github)}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-all"
                      aria-label="GitHub"
                    >
                      <FaGithub className="w-4 h-4" />
                    </a>
                  )}
                  {profile?.socialLinks?.linkedin && (
                    <a
                      href={ensureAbsoluteUrl(profile.socialLinks.linkedin)}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-blue-400 hover:border-blue-500/30 transition-all"
                      aria-label="LinkedIn"
                    >
                      <FaLinkedin className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7">
            <Card className="p-6 sm:p-8 bg-slate-900/60 border-slate-800">
              {submitted ? (
                <div className="p-8 text-center space-y-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                    <HiOutlineCheckCircle className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-bold text-emerald-300">
                      Message Dispatched Successfully!
                    </h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Thank you for reaching out. Your inquiry has been stored in the portfolio database and I will respond promptly.
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {serverError && (
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                      <HiOutlineExclamationCircle className="w-5 h-5 shrink-0" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Your Full Name"
                      required
                      placeholder="Jane Doe"
                      error={errors.name?.message}
                      {...register('name')}
                    />

                    <Input
                      label="Your Email Address"
                      required
                      type="email"
                      placeholder="jane@company.com"
                      error={errors.email?.message}
                      {...register('email')}
                    />
                  </div>

                  <Input
                    label="Subject"
                    required
                    placeholder="e.g. Software Engineering Opportunity / Collaboration"
                    error={errors.subject?.message}
                    {...register('subject')}
                  />

                  <Input
                    label="Your Message"
                    required
                    isTextarea
                    rows={5}
                    placeholder="Describe the opportunity, project context, or team requirements..."
                    error={errors.message?.message}
                    {...register('message')}
                  />

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="w-full"
                      isLoading={isSubmitting}
                      rightIcon={<HiOutlinePaperAirplane className="w-4 h-4 rotate-90" />}
                    >
                      Send Message to Kush
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};
