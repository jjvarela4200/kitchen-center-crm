'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud, X, FileText } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import type { CreateLeadInput, ProjectType, BudgetRange, Timeline } from '@/types/lead';

type FormState = {
  full_name: string;
  email: string;
  phone: string;
  project_type: ProjectType | '';
  budget_range: BudgetRange | '';
  timeline: Timeline | '';
  address: string;
  city: string;
  state: string;
  zip: string;
  notes: string;
};

const INITIAL: FormState = {
  full_name: '',
  email: '',
  phone: '',
  project_type: '',
  budget_range: '',
  timeline: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  notes: '',
};

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function LeadIntakeForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  function addFiles(incoming: FileList | null) {
    if (!incoming) return;
    const allowed = Array.from(incoming).filter((f) => {
      const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
      return ['pdf', 'png', 'jpg', 'jpeg'].includes(ext) && f.size <= 10 * 1024 * 1024;
    });
    setFiles((prev) => [...prev, ...allowed].slice(0, 5));
  }

  function removeFile(idx: number) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.project_type) {
      setError('Please select a project type.');
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      // Upload blueprints first if any
      let blueprint_urls: string[] | undefined;
      if (files.length > 0) {
        const fd = new FormData();
        files.forEach((f) => fd.append('files', f));
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: fd });
        if (!uploadRes.ok) {
          const data = await uploadRes.json().catch(() => ({}));
          throw new Error((data as { error?: string }).error ?? 'File upload failed');
        }
        const uploadData = await uploadRes.json() as { urls: string[] };
        blueprint_urls = uploadData.urls;
      }

      const body: CreateLeadInput = {
        full_name: form.full_name,
        email: form.email,
        phone: form.phone || undefined,
        project_type: form.project_type as ProjectType,
        budget_range: (form.budget_range || undefined) as BudgetRange | undefined,
        timeline: (form.timeline || undefined) as Timeline | undefined,
        address: form.address || undefined,
        city: form.city || undefined,
        state: form.state || undefined,
        zip: form.zip || undefined,
        notes: form.notes || undefined,
        blueprint_urls,
      };

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Submission failed');
      router.push('/intake/success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Contact Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="text-base font-semibold text-gray-900">Contact Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Full Name *" id="full_name" required placeholder="Jane Smith" value={form.full_name} onChange={set('full_name')} />
          <Input label="Email Address *" id="email" type="email" required placeholder="jane@example.com" value={form.email} onChange={set('email')} />
          <Input label="Phone Number" id="phone" type="tel" placeholder="(512) 555-0100" value={form.phone} onChange={set('phone')} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <Input label="Street Address" id="address" placeholder="123 Main St" value={form.address} onChange={set('address')} />
          </div>
          <Input label="City" id="city" placeholder="Austin" value={form.city} onChange={set('city')} />
          <Input label="State" id="state" placeholder="TX" value={form.state} onChange={set('state')} />
        </div>
      </div>

      {/* Project Details */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="text-base font-semibold text-gray-900">Project Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select label="Project Type *" id="project_type" required value={form.project_type} onChange={set('project_type')}>
            <option value="">Select type…</option>
            <option value="kitchen">Kitchen</option>
            <option value="bathroom">Bathroom</option>
            <option value="laundry">Laundry Room</option>
            <option value="closet">Closet</option>
            <option value="other">Other</option>
          </Select>
          <Select label="Budget Range" id="budget_range" value={form.budget_range} onChange={set('budget_range')}>
            <option value="">Not sure yet</option>
            <option value="under_5k">Under $5,000</option>
            <option value="5k_10k">$5,000 – $10,000</option>
            <option value="10k_20k">$10,000 – $20,000</option>
            <option value="20k_50k">$20,000 – $50,000</option>
            <option value="over_50k">Over $50,000</option>
          </Select>
          <Select label="Desired Timeline" id="timeline" value={form.timeline} onChange={set('timeline')}>
            <option value="">Flexible</option>
            <option value="asap">As soon as possible</option>
            <option value="1_3_months">1 – 3 months</option>
            <option value="3_6_months">3 – 6 months</option>
            <option value="6_plus_months">6+ months</option>
            <option value="planning">Just planning</option>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="notes" className="text-sm font-medium text-gray-700">Tell us about your project</label>
          <textarea
            id="notes"
            rows={4}
            placeholder="Describe your vision, style preferences, measurements, or any other details…"
            value={form.notes}
            onChange={set('notes')}
            className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Blueprint Upload */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Floor Plans / Blueprints</h2>
          <p className="text-sm text-gray-500 mt-0.5">Optional — upload PDF or image files of your floor plan. Up to 5 files, 10 MB each.</p>
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
          className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-8 cursor-pointer transition-colors ${
            dragging ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
          }`}
        >
          <UploadCloud className={`w-8 h-8 ${dragging ? 'text-blue-500' : 'text-gray-400'}`} />
          <p className="text-sm text-gray-600">
            <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-400">PDF, PNG, JPG · Max 10 MB per file</p>
        </div>
        <input ref={fileInputRef} type="file" multiple accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={(e) => addFiles(e.target.files)} />

        {files.length > 0 && (
          <ul className="space-y-2">
            {files.map((f, i) => (
              <li key={i} className="flex items-center gap-3 rounded-lg bg-gray-50 border border-gray-200 px-3 py-2">
                <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span className="flex-1 text-sm text-gray-800 truncate">{f.name}</span>
                <span className="text-xs text-gray-400 flex-shrink-0">{formatBytes(f.size)}</span>
                <button type="button" onClick={() => removeFile(i)} className="p-0.5 rounded text-gray-400 hover:text-red-500 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={submitting} size="lg" className="w-full sm:w-auto">
        {submitting ? 'Submitting…' : 'Submit Request'}
      </Button>
    </form>
  );
}
