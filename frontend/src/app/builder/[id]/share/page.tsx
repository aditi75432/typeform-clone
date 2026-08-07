// frontend/src/app/builder/[id]/share/page.tsx
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useFormStore } from '@/store/formStore';
import { useToast } from '@/components/Toast';
import {
  ChevronLeft,
  Loader2,
  Eye,
  Link2,
  Copy,
  Check,
  Share2,
  Globe,
  Lock,
  QrCode,
  Code2,
  Mail,
  Users,
} from 'lucide-react';

export default function SharePage() {
  const params = useParams();
  const router = useRouter();
  const formId = Number(params.id);
  const { toast } = useToast();

  const { form, isLoading, fetchForm, togglePublish, saveForm } = useFormStore();

  const [copied, setCopied] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    if (formId && !form) fetchForm(formId);
  }, [formId, form, fetchForm]);

  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/to/${formId}` : `/to/${formId}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast('Link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Could not copy link', 'error');
    }
  };

  const handleTogglePublish = async () => {
    if (!form) return;
    setIsPublishing(true);
    try {
      togglePublish();
      await saveForm();
      toast(
        form.is_published
          ? 'Form unpublished — it is no longer accepting responses.'
          : 'Form published — share the link to start collecting responses.',
        form.is_published ? 'info' : 'success'
      );
    } catch {
      toast('Could not update publish status', 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  if (isLoading && !form) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-gray-300" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Top Navigation */}
      <header className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white z-30 shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            onClick={() => router.push('/')}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors shrink-0"
            aria-label="Back to workspace"
          >
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <div className="w-7 h-7 rounded-md bg-[#262627] flex items-center justify-center shrink-0">
            <span className="text-white font-black text-sm leading-none tracking-tighter">T</span>
          </div>
          <span className="font-semibold text-sm text-[#262627] truncate">{form?.title || 'Loading...'}</span>
        </div>

        <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          <button
            onClick={() => router.push(`/builder/${formId}`)}
            className="px-4 py-1.5 text-sm font-medium text-gray-500 hover:text-[#262627] transition-colors"
          >
            Create
          </button>
          <button
            onClick={() => router.push(`/results/${formId}`)}
            className="px-4 py-1.5 text-sm font-medium text-gray-500 hover:text-[#262627] transition-colors"
          >
            Results
          </button>
          <button
            onClick={() => router.push(`/builder/${formId}/connect`)}
            className="px-4 py-1.5 text-sm font-medium text-gray-500 hover:text-[#262627] transition-colors"
          >
            Connect
          </button>
          <span className="px-4 py-1.5 text-sm font-semibold text-[#262627] border-b-2 border-[#262627]">
            Share
          </span>
        </nav>

        <div className="flex items-center gap-2 justify-end flex-1">
          <button
            onClick={() => window.open(`/to/${formId}?preview=1`, '_blank')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Preview</span>
          </button>
          <button
            onClick={handleTogglePublish}
            disabled={isPublishing}
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold bg-[#262627] text-white rounded-md hover:bg-black transition-colors disabled:opacity-50"
          >
            {isPublishing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : form?.is_published ? (
              'Unpublish'
            ) : (
              'Publish'
            )}
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto bg-[#fafafa] px-6 py-10">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-lg bg-[#262627] flex items-center justify-center">
              <Share2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-[#262627]">Share</h1>
          </div>
          <p className="text-sm text-gray-500 mb-8 ml-12">
            Share your typeform with your audience. Publish it first to start collecting responses.
          </p>

          {/* Publish status card */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    form?.is_published ? 'bg-green-100' : 'bg-gray-100'
                  }`}
                >
                  {form?.is_published ? (
                    <Globe className="w-5 h-5 text-green-600" />
                  ) : (
                    <Lock className="w-5 h-5 text-gray-500" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#262627]">
                    {form?.is_published ? 'Published' : 'Not published'}
                  </p>
                  <p className="text-xs text-gray-400">
                    {form?.is_published
                      ? 'Your form is live and accepting responses.'
                      : 'Publish your form to start collecting responses.'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleTogglePublish}
                disabled={isPublishing}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 ${
                  form?.is_published
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    : 'bg-[#262627] text-white hover:bg-black'
                }`}
              >
                {isPublishing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : form?.is_published ? (
                  'Unpublish'
                ) : (
                  'Publish now'
                )}
              </button>
            </div>
          </div>

          {/* Share link */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
            <div className="flex items-center gap-2 mb-4">
              <Link2 className="w-4 h-4 text-gray-400" />
              <h2 className="text-sm font-semibold text-[#262627]">Public link</h2>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Share this link with anyone. No login required to fill the form.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg min-w-0">
                <Globe className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span className="text-sm text-gray-600 truncate font-mono">{shareUrl}</span>
              </div>
              <button
                onClick={handleCopyLink}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shrink-0 ${
                  copied
                    ? 'bg-green-600 text-white'
                    : 'bg-[#262627] text-white hover:bg-black'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" strokeWidth={3} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy link
                  </>
                )}
              </button>
            </div>
            {!form?.is_published && (
              <p className="mt-3 text-xs text-amber-600 flex items-center gap-1.5">
                <Lock className="w-3 h-3" />
                Publish the form first so respondents can access it.
              </p>
            )}
          </div>

          {/* Coming-soon sharing methods */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: <QrCode className="w-5 h-5" />, label: 'QR Code', desc: 'Download a QR code for print.' },
              { icon: <Code2 className="w-5 h-5" />, label: 'Embed', desc: 'Embed in your website or app.' },
              { icon: <Mail className="w-5 h-5" />, label: 'Email', desc: 'Send via email campaign.' },
              { icon: <Users className="w-5 h-5" />, label: 'Team share', desc: 'Collaborate with your team.' },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white border border-dashed border-gray-200 rounded-xl p-5 opacity-60 cursor-not-allowed"
              >
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 mb-3">
                  {item.icon}
                </div>
                <p className="text-sm font-medium text-[#262627] mb-0.5">{item.label}</p>
                <p className="text-xs text-gray-400">{item.desc}</p>
                <span className="inline-block mt-2 text-[10px] font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  Coming soon
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
