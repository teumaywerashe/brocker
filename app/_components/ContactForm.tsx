'use client';

import { useActionState } from 'react';
import { contactAction } from '@/lib/actions/contact';

export default function ContactForm({ houseId }: { houseId: string }) {
  const [state, action, pending] = useActionState(contactAction, undefined);

  if (state?.success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-800 text-sm">
        Message sent! The owner will be in touch.
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="houseId" value={houseId} />

      <div>
        <label className="label" htmlFor="senderName">Your name</label>
        <input id="senderName" name="senderName" className="input" placeholder="Jane Doe" />
        {state?.errors?.senderName && <p className="field-error">{state.errors.senderName[0]}</p>}
      </div>

      <div>
        <label className="label" htmlFor="contactInfo">Your email or phone</label>
        <input id="contactInfo" name="contactInfo" className="input" placeholder="jane@example.com" />
        {state?.errors?.contactInfo && <p className="field-error">{state.errors.contactInfo[0]}</p>}
      </div>

      <div>
        <label className="label" htmlFor="message">Message</label>
        <textarea id="message" name="message" rows={4} className="input resize-none" placeholder="I'm interested in this property…" />
        {state?.errors?.message && <p className="field-error">{state.errors.message[0]}</p>}
      </div>

      {state?.message && <p className="field-error">{state.message}</p>}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
