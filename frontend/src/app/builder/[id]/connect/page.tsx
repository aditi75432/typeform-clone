// frontend/src/app/builder/[id]/connect/page.tsx
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useFormStore } from '@/store/formStore';
import {
  ChevronLeft,
  Loader2,
  Eye,
  Zap,
  Webhook,
  Mail,
  Sheet,
  MessageSquare,
  PlugZap,
  Lock,
} from 'lucide-react';

const INTEGRATIONS = [
  {
    icon: <Webhook className="w-5 h-5" />,
    name: 'Webhooks',
    desc: 'Send responses to any URL in real-time.',
    badge: 'Coming soon',
  },
  {
    icon: <Mail className="w-5 h-5" />,
    name: 'Email notifications',
    desc: 'Get an email every time someone responds.',
    badge: 'Coming soon',
  },
  {
    icon: <Sheet className="w-5 h-5" />,
    name: 'Google Sheets',
    desc: 'Automatically sync responses to a spreadsheet.',
    badge: 'Coming soon',
  },
  {
    icon: <MessageSquare className="w-5 h-5" />,
    name: 'Slack',
    desc: 'Post new responses to a Slack channel.',
    badge: 'Coming soon',
  },
  {
    icon: <Zap className="w-5 h-5" />,
    name: 'Zapier',
    desc: 'Connect to 6,000+ apps with no code.',
    badge: 'Coming soon',
  },
];

export default function ConnectPage() {
  const params = useParams();
  const router = useRouter();
  const formId = Number(params.id);

  const { form, isLoading, fetchForm } = useFormStore();

  useEffect(() => {
    if (formId && !form) fetchForm(formId);
  }, [formId, form, fetchForm]);

  if (isLoading && !form) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-gray-300" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Top Navigation — identical chrome to builder */}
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
          <span className="px-4 py-1.5 text-sm font-semibold text-[#262627] border-b-2 border-[#262627]">
            Connect
          </span>
          <button
            onClick={() => router.push(`/builder/${formId}/share`)}
            className="px-4 py-1.5 text-sm font-medium text-gray-500 hover:text-[#262627] transition-colors"
          >
            Share
          </button>
        </nav>

        <div className="flex items-center gap-2 justify-end flex-1">
          <button
            onClick={() => window.open(`/to/${formId}?preview=1`, '_blank')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">Preview</span>
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto bg-[#fafafa] px-6 py-10">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-lg bg-[#262627] flex items-center justify-center">
              <PlugZap className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-[#262627]">Connect</h1>
          </div>
          <p className="text-sm text-gray-500 mb-8 ml-12">
            Automate your workflow by connecting your typeform to other apps.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {INTEGRATIONS.map((integration) => (
              <div
                key={integration.name}
                className="relative bg-white border border-gray-200 rounded-xl p-5 flex items-start gap-4 opacity-70 cursor-not-allowed"
              >
                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 text-gray-500">
                  {integration.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="text-sm font-semibold text-[#262627]">{integration.name}</h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-semibold rounded-full">
                      <Lock className="w-2.5 h-2.5" />
                      {integration.badge}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">{integration.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 bg-white border border-dashed border-gray-200 rounded-xl px-6 py-8 text-center">
            <Zap className="w-8 h-8 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-500 mb-1">More integrations coming soon</p>
            <p className="text-xs text-gray-400">
              Webhooks, Zapier, Make, and native integrations are on the roadmap.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
