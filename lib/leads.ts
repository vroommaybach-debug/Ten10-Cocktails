import {computeCartTotals, type CartItem} from './cart-store';
import {
  createBookingLeadDoc,
  createOrderLeadDoc,
  createQuoteLeadDoc,
} from './firebase/firestore';
import {
  buildBookingWhatsAppMessage,
  buildOrderWhatsAppMessage,
  buildQuoteWhatsAppMessage,
  buildWhatsAppUrl,
  type EventRequestInput,
  generateLeadRef,
  type OrderCustomerInput,
} from './whatsapp';

export interface LeadSubmissionResult {
  refId: string;
  leadId?: string;
  message: string;
  whatsappUrl: string;
  savedToDatabase: boolean;
}

export async function submitOrderLead(
  customer: OrderCustomerInput,
  items: CartItem[]
): Promise<LeadSubmissionResult> {
  const refId = generateLeadRef('order');
  const message = buildOrderWhatsAppMessage({refId, customer, items});
  const whatsappUrl = buildWhatsAppUrl(message);
  const {count, subtotalNgn} = computeCartTotals(items);

  const leadId = await createOrderLeadDoc({
    refId,
    customer,
    items,
    totalUnits: count,
    estimatedSubtotalNgn: subtotalNgn,
    whatsappMessage: message,
  });

  return {
    refId,
    leadId,
    message,
    whatsappUrl,
    savedToDatabase: true,
  };
}

export async function submitEventLead(
  mode: 'quote' | 'book',
  input: EventRequestInput,
  packageLabel: string
): Promise<LeadSubmissionResult> {
  const refId = generateLeadRef(mode);
  const message =
    mode === 'quote'
      ? buildQuoteWhatsAppMessage({refId, input, packageLabel})
      : buildBookingWhatsAppMessage({refId, input, packageLabel});
  const whatsappUrl = buildWhatsAppUrl(message);

  const leadId =
    mode === 'quote'
      ? await createQuoteLeadDoc({
          refId,
          input,
          packageLabel,
          whatsappMessage: message,
        })
      : await createBookingLeadDoc({
          refId,
          input,
          packageLabel,
          whatsappMessage: message,
        });

  return {
    refId,
    leadId,
    message,
    whatsappUrl,
    savedToDatabase: true,
  };
}
