'use client';

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#121212] text-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
        <p className="text-gray-400 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-300">
              By accessing and using Signy, you accept and agree to be bound by these Terms of Service.
              If you do not agree to these terms, please do not use our service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Description of Service</h2>
            <p className="text-gray-300">
              Signy provides a cloud-based document signing platform that allows users to upload, sign,
              label, and share PDF documents digitally. The service includes document storage, electronic
              signature capabilities, and document sharing features.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. User Accounts</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-300 ml-4">
              <li>You must create an account to use our service</li>
              <li>You are responsible for maintaining the confidentiality of your account credentials</li>
              <li>You must provide accurate and complete information when creating your account</li>
              <li>You must be at least 16 years old to create an account</li>
              <li>One person or legal entity may not maintain more than one account</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Acceptable Use</h2>
            <p className="text-gray-300 mb-4">You agree not to:</p>
            <ul className="list-disc list-inside space-y-2 text-gray-300 ml-4">
              <li>Use the service for any illegal purpose or in violation of any laws</li>
              <li>Upload malicious software or harmful content</li>
              <li>Attempt to gain unauthorized access to our systems</li>
              <li>Impersonate another person or entity</li>
              <li>Interfere with or disrupt the service or servers</li>
              <li>Use the service to transmit spam or unsolicited communications</li>
              <li>Violate any intellectual property rights</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Document Ownership and Rights</h2>
            <p className="text-gray-300">
              You retain all rights to the documents you upload to Signy. By uploading documents, you
              grant us a limited license to store, process, and display your documents solely for the
              purpose of providing our service to you.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Electronic Signatures</h2>
            <p className="text-gray-300">
              Signatures created through Signy are intended to be legally binding electronic signatures.
              You acknowledge that electronic signatures have the same legal effect as handwritten signatures
              in many jurisdictions. It is your responsibility to ensure that electronic signatures are
              legally valid for your intended use.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Document Storage and Limits</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-300 ml-4">
              <li>Maximum file size per upload: 500MB</li>
              <li>Supported file format: PDF</li>
              <li>Documents are stored securely in the cloud</li>
              <li>You are responsible for maintaining backups of important documents</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Sharing and Access</h2>
            <p className="text-gray-300">
              When you share documents through Signy, you are responsible for:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-300 ml-4">
              <li>Ensuring you have the right to share the document</li>
              <li>Managing access permissions and expiration dates</li>
              <li>The actions of users you grant access to</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. Privacy and Data Protection</h2>
            <p className="text-gray-300">
              Your use of Signy is also governed by our Privacy Policy. We are committed to protecting
              your privacy and comply with GDPR and other applicable data protection laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">10. Service Availability</h2>
            <p className="text-gray-300">
              We strive to provide continuous service availability, but we do not guarantee uninterrupted
              access. We may suspend or terminate the service for maintenance, upgrades, or other reasons.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">11. Termination</h2>
            <p className="text-gray-300">
              We reserve the right to suspend or terminate your account if you violate these terms.
              You may delete your account at any time from your account settings. Upon termination,
              your data will be deleted in accordance with our Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">12. Disclaimer of Warranties</h2>
            <p className="text-gray-300">
              THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED.
              WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, SECURE, OR ERROR-FREE.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">13. Limitation of Liability</h2>
            <p className="text-gray-300">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR ANY INDIRECT,
              INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR
              REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">14. Indemnification</h2>
            <p className="text-gray-300">
              You agree to indemnify and hold harmless Signy from any claims, damages, or expenses
              arising from your use of the service or violation of these terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">15. Changes to Terms</h2>
            <p className="text-gray-300">
              We may modify these terms at any time. We will notify you of material changes by email
              or through the service. Continued use of the service after changes constitutes acceptance
              of the new terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">16. Governing Law</h2>
            <p className="text-gray-300">
              These terms shall be governed by and construed in accordance with the laws of the
              jurisdiction in which Signy operates, without regard to conflict of law principles.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">17. Contact Information</h2>
            <p className="text-gray-300">
              For questions about these Terms of Service, please contact us at legal@signy.app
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
