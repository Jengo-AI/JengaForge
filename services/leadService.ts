import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { firebaseClient, FIREBASE_UNAVAILABLE } from '../firebase';
import { isValidHttpUrl, sanitizeClientErrorMessage } from './securityUtils';
import {
  isHoneypotClear,
  isLeadEmail,
  isNewsletterSource,
  isPartnerKind,
  normalizeLeadEmail,
  sanitizeLeadText,
  type NewsletterSource,
  type PartnerKind,
} from './leadValidation';

export interface LeadResult {
  success: boolean;
  message: string;
}

function leadsUnavailable(): LeadResult {
  return {
    success: false,
    message: `${FIREBASE_UNAVAILABLE} Email aicreatorske@gmail.com if you want to join the list or send a partnership note.`,
  };
}

export async function subscribeToNewsletter(input: {
  email: string;
  consent: boolean;
  source: NewsletterSource;
  website?: string;
}): Promise<LeadResult> {
  if (!isHoneypotClear(input.website)) {
    return { success: true, message: 'You are on the list. We will send new AI tools weekly.' };
  }
  if (!input.consent) {
    return { success: false, message: 'Please confirm that you want weekly AI tool emails.' };
  }
  if (!isLeadEmail(input.email)) {
    return { success: false, message: 'Enter a valid email address.' };
  }
  if (!isNewsletterSource(input.source)) {
    return { success: false, message: 'This signup form is not available.' };
  }
  if (!firebaseClient) return leadsUnavailable();

  const email = normalizeLeadEmail(input.email);
  try {
    await setDoc(doc(firebaseClient.db, 'newsletterSignups', email), {
      email,
      consent: true,
      source: input.source,
      website: '',
      createdAt: serverTimestamp(),
    });
    return { success: true, message: 'You are on the list. We will send new AI tools weekly.' };
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === 'permission-denied' || code === 'already-exists') {
      return { success: true, message: 'You are on the list. We will send new AI tools weekly.' };
    }
    return {
      success: false,
      message: sanitizeClientErrorMessage(error, 'Could not save this signup. Please try again.'),
    };
  }
}

export async function submitPartnerLead(input: {
  kind: PartnerKind;
  name: string;
  email: string;
  organization: string;
  websiteUrl: string;
  message: string;
  consent: boolean;
  website?: string;
}): Promise<LeadResult> {
  if (!isHoneypotClear(input.website)) {
    return { success: true, message: 'Thanks. We received your note and will review it.' };
  }
  if (!input.consent) {
    return { success: false, message: 'Please confirm that JengaForge may store this note and reply by email.' };
  }
  if (!isPartnerKind(input.kind)) {
    return { success: false, message: 'Choose Submit a tool or Partner with JengaForge.' };
  }
  if (!isLeadEmail(input.email)) {
    return { success: false, message: 'Enter a valid email address.' };
  }

  const name = sanitizeLeadText(input.name, 80);
  const organization = sanitizeLeadText(input.organization, 80);
  const message = input.message.trim().slice(0, 2000);
  const websiteUrl = input.websiteUrl.trim();

  if (name.length < 2) return { success: false, message: 'Enter your name.' };
  if (message.length < 10) return { success: false, message: 'Add a short note of at least 10 characters.' };
  if (websiteUrl && !isValidHttpUrl(websiteUrl, true)) {
    return { success: false, message: 'Use a public HTTPS website URL, or leave the field blank.' };
  }
  if (!firebaseClient) return leadsUnavailable();

  const leadId = `lead-${crypto.randomUUID()}`;
  try {
    await setDoc(doc(firebaseClient.db, 'partnerLeads', leadId), {
      id: leadId,
      kind: input.kind,
      name,
      email: normalizeLeadEmail(input.email),
      organization,
      websiteUrl,
      message,
      consent: true,
      website: '',
      createdAt: serverTimestamp(),
    });
    return { success: true, message: 'Thanks. We received your note and will review it.' };
  } catch (error) {
    return {
      success: false,
      message: sanitizeClientErrorMessage(error, 'Could not send this note. Please try again.'),
    };
  }
}
