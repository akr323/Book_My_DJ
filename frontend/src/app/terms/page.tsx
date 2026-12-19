import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms & Conditions',
  description: 'Read the Book My DJ platform terms, booking lock policies, and vendor guidelines.',
  path: '/terms',
});

export default function TermsPage() {
  return (
    <div className="min-h-screen pt-24 pb-20 bg-gray-50 dark:bg-gray-950 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white">Terms of Service</h1>
        <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-100 dark:border-gray-800 space-y-4 text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          <p>Last updated: November 2024</p>
          <h3 className="font-bold text-gray-900 dark:text-white text-base">1. Marketplace Platform</h3>
          <p>
            Book My DJ (BookMyDJ) acts as a technology intermediary connecting event hosts (&quot;Customers&quot;) with independent DJ operators and sound equipment rental providers (&quot;Vendors&quot;).
          </p>
          <h3 className="font-bold text-gray-900 dark:text-white text-base">2. Booking & Advance Payments</h3>
          <p>
            Bookings are confirmed only after online payment of the designated advance fee processed via Razorpay. The remaining balance is payable directly to the DJ owner at the venue.
          </p>
          <h3 className="font-bold text-gray-900 dark:text-white text-base">3. Cancellations & Refunds</h3>
          <p>
            Cancellations are governed by the policy stated in the booking receipt. Refunds are credited back to the original payment source within 5-7 business days.
          </p>
          <h3 className="font-bold text-gray-900 dark:text-white text-base">4. Vendor Compliance</h3>
          <p>
            Vendors must maintain accurate equipment inventories and uphold commitments for confirmed bookings. Unjustified cancellations result in account suspension.
          </p>
        </div>
      </div>
    </div>
  );
}

