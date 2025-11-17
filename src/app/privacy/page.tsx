'use client';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#121212] text-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
        <p className="text-gray-400 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
            <p className="text-gray-300">
              Welcome to Signy. We respect your privacy and are committed to protecting your personal data.
              This privacy policy will inform you about how we look after your personal data and tell you
              about your privacy rights and how the law protects you.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Data We Collect</h2>
            <p className="text-gray-300 mb-4">We collect the following types of data:</p>
            <ul className="list-disc list-inside space-y-2 text-gray-300 ml-4">
              <li><strong>Account Information:</strong> Email address, name, password (encrypted)</li>
              <li><strong>Document Data:</strong> PDF files you upload and their associated labels/signatures</li>
              <li><strong>Usage Data:</strong> How you interact with our service, IP address, browser type</li>
              <li><strong>Cookies:</strong> Essential cookies for authentication and user preferences</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. How We Use Your Data</h2>
            <p className="text-gray-300 mb-4">We use your data for the following purposes:</p>
            <ul className="list-disc list-inside space-y-2 text-gray-300 ml-4">
              <li>To provide and maintain our document signing service</li>
              <li>To notify you about changes to our service</li>
              <li>To provide customer support</li>
              <li>To detect, prevent, and address technical issues</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Legal Basis for Processing (GDPR)</h2>
            <p className="text-gray-300 mb-4">We process your personal data under the following legal bases:</p>
            <ul className="list-disc list-inside space-y-2 text-gray-300 ml-4">
              <li><strong>Contract:</strong> Processing necessary to provide our service to you</li>
              <li><strong>Consent:</strong> For optional features like analytics and marketing</li>
              <li><strong>Legal Obligation:</strong> To comply with applicable laws</li>
              <li><strong>Legitimate Interest:</strong> To improve our service and prevent fraud</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Data Storage and Security</h2>
            <p className="text-gray-300">
              Your documents are stored securely using BackBlaze B2 cloud storage with encryption.
              We implement industry-standard security measures to protect your data from unauthorized
              access, alteration, or destruction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Your Rights (GDPR)</h2>
            <p className="text-gray-300 mb-4">Under GDPR, you have the following rights:</p>
            <ul className="list-disc list-inside space-y-2 text-gray-300 ml-4">
              <li><strong>Right to Access:</strong> Request a copy of your personal data</li>
              <li><strong>Right to Rectification:</strong> Request correction of inaccurate data</li>
              <li><strong>Right to Erasure:</strong> Request deletion of your personal data</li>
              <li><strong>Right to Restrict Processing:</strong> Request limitation of data processing</li>
              <li><strong>Right to Data Portability:</strong> Receive your data in a structured format</li>
              <li><strong>Right to Object:</strong> Object to processing of your personal data</li>
              <li><strong>Right to Withdraw Consent:</strong> Withdraw consent at any time</li>
            </ul>
            <p className="text-gray-300 mt-4">
              You can exercise these rights from your account settings page or by contacting us.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Data Retention</h2>
            <p className="text-gray-300">
              We retain your documents and personal data for as long as your account is active or as
              needed to provide you services. You can delete your documents at any time. If you delete
              your account, we will delete or anonymize your personal data within 30 days, except where
              we are required to retain it for legal purposes.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Third-Party Services</h2>
            <p className="text-gray-300 mb-4">We use the following third-party services:</p>
            <ul className="list-disc list-inside space-y-2 text-gray-300 ml-4">
              <li><strong>BackBlaze B2:</strong> For document storage</li>
              <li><strong>Supabase:</strong> For authentication and database services</li>
              <li><strong>Vercel:</strong> For hosting and deployment</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. International Data Transfers</h2>
            <p className="text-gray-300">
              Your data may be transferred to and processed in countries outside of your residence.
              We ensure appropriate safeguards are in place to protect your data in compliance with GDPR.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">10. Children's Privacy</h2>
            <p className="text-gray-300">
              Our service is not intended for children under 16 years of age. We do not knowingly collect
              personal information from children under 16.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">11. Changes to This Policy</h2>
            <p className="text-gray-300">
              We may update this privacy policy from time to time. We will notify you of any changes by
              posting the new privacy policy on this page and updating the "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">12. Contact Us</h2>
            <p className="text-gray-300">
              If you have any questions about this privacy policy or wish to exercise your rights,
              please contact us at privacy@signy.app
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">13. Data Protection Officer</h2>
            <p className="text-gray-300">
              For GDPR-related inquiries, you can contact our Data Protection Officer at dpo@signy.app
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">14. Supervisory Authority</h2>
            <p className="text-gray-300">
              If you are located in the EU/EEA, you have the right to lodge a complaint with your local
              data protection supervisory authority.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-700">
          <a
            href="/dashboard"
            className="text-[#edb5b5] hover:text-[#f2c4c4] underline"
          >
            ← Back to Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
