'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import Link from 'next/link';

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleAcceptAll = () => {
    const consent = {
      essential: true,
      analytics: true,
      marketing: true,
      preferences: true,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('cookie-consent', JSON.stringify(consent));
    setShowBanner(false);
  };

  const handleAcceptEssential = () => {
    const consent = {
      essential: true,
      analytics: false,
      marketing: false,
      preferences: false,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('cookie-consent', JSON.stringify(consent));
    setShowBanner(false);
  };

  const handleClose = () => {
    handleAcceptEssential();
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-[#1a1a1a] border-t border-[#333] shadow-lg">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-white font-semibold mb-2">Cookie Consent</h3>
            <p className="text-gray-300 text-sm mb-4">
              We use cookies to ensure you get the best experience on our website.
              Essential cookies are required for the site to function.
              You can choose to accept all cookies or only essential ones.{' '}
              <Link href="/privacy" className="text-[#edb5b5] hover:underline">
                Learn more in our Privacy Policy
              </Link>
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleAcceptAll}
                className="bg-[#edb5b5] text-black hover:bg-[#f2c4c4]"
              >
                Accept All
              </Button>
              <Button
                onClick={handleAcceptEssential}
                variant="outline"
                className="border-gray-600 text-white hover:bg-[#333]"
              >
                Essential Only
              </Button>
              <Link href="/settings#privacy">
                <Button
                  variant="ghost"
                  className="text-gray-300 hover:text-white hover:bg-[#333]"
                >
                  Customize
                </Button>
              </Link>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white p-1"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
