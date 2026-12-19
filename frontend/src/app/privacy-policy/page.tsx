import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy',
  description: 'Read the Book My DJ privacy policy covering customer and DJ partner data protection.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen pt-24 pb-20 bg-gray-50 dark:bg-gray-950 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white">Privacy Policy</h1>
        <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-gray-100 dark:border-gray-800 space-y-4 text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          <p>Last updated: November 2024</p>
          <h3 className="font-bold text-gray-900 dark:text-white text-base">1. Information We Collect</h3>
          <p>
            We collect personal details such as name, phone number, email address, event addresses, and geolocation (with explicit permission) to facilitate DJ discovery and booking transactions.
          </p>
          <h3 className="font-bold text-gray-900 dark:text-white text-base">2. Security of Payment Information</h3>
          <p>
            Book My DJ (BookMyDJ) does NOT store credit/debit card numbers or bank credentials on platform servers. All payment handling is securely delegated to Razorpay compliant with PCI-DSS standards.
          </p>
          <h3 className="font-bold text-gray-900 dark:text-white text-base">3. Vendor Privacy Protection</h3>
          <p>
            As mandated by our marketplace privacy policy, DJ vendors&apos; residential home addresses are strictly kept private; only business service areas and city coverage are publicly visible.
          </p>
        </div>
      </div>
    </div>
  );
}

