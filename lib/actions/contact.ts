'use server';

export type ContactState = { success?: boolean; errors?: Record<string, string[]>; message?: string } | undefined;

export async function contactAction(state: ContactState, formData: FormData): Promise<ContactState> {
  const houseId = formData.get('houseId') as string;
  const senderName = formData.get('senderName') as string;
  const message = formData.get('message') as string;
  const contactInfo = formData.get('contactInfo') as string;

  const errors: Record<string, string[]> = {};
  if (!senderName) errors['senderName'] = ['Name is required'];
  if (!message) errors['message'] = ['Message is required'];
  if (!contactInfo) errors['contactInfo'] = ['Contact info is required'];
  if (Object.keys(errors).length) return { errors };

  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';
  const res = await fetch(`${API_URL}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ houseId, senderName, message, contactInfo }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { error?: string };
    return { message: err.error ?? 'Failed to send message' };
  }

  return { success: true };
}
