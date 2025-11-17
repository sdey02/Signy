'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Download, Trash2, Shield, Cookie, ArrowLeft } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function SettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createBrowserClient();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [consents, setConsents] = useState({
    analytics: false,
    marketing: false,
    preferences: true,
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      const savedConsent = localStorage.getItem('cookie-consent');
      if (savedConsent) {
        const consent = JSON.parse(savedConsent);
        setConsents({
          analytics: consent.analytics || false,
          marketing: consent.marketing || false,
          preferences: consent.preferences !== false,
        });
      }

      setLoading(false);
    }
    loadUser();
  }, [router, supabase]);

  const handleConsentUpdate = async (type: string, value: boolean) => {
    const newConsents = { ...consents, [type]: value };
    setConsents(newConsents);

    const consent = {
      essential: true,
      ...newConsents,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('cookie-consent', JSON.stringify(consent));

    if (user) {
      try {
        await fetch('/api/gdpr/consent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            consents: Object.entries(newConsents).map(([key, val]) => ({
              consentType: key,
              consentGiven: val,
            })),
          }),
        });

        toast({
          title: 'Preferences Updated',
          description: 'Your privacy preferences have been saved.',
        });
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to save preferences.',
          variant: 'destructive',
        });
      }
    }
  };

  const handleExportData = async () => {
    if (!user) return;

    try {
      const response = await fetch('/api/gdpr/export-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `signy_data_export_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: 'Data Exported',
        description: 'Your data has been downloaded successfully.',
      });
    } catch (error) {
      toast({
        title: 'Export Failed',
        description: 'Failed to export your data. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteAccount = async () => {
    if (!user || deleteConfirmation !== 'DELETE') {
      toast({
        title: 'Invalid Confirmation',
        description: 'Please type DELETE to confirm account deletion.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch('/api/gdpr/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          confirmation: deleteConfirmation,
        }),
      });

      if (!response.ok) throw new Error('Deletion failed');

      await supabase.auth.signOut();

      toast({
        title: 'Account Deleted',
        description: 'Your account and all data have been permanently deleted.',
      });

      router.push('/');
    } catch (error) {
      toast({
        title: 'Deletion Failed',
        description: 'Failed to delete account. Please try again.',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      <div className="max-w-4xl mx-auto p-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/dashboard')}
            className="text-gray-400 hover:text-white mb-4"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="text-4xl font-bold">Privacy & Settings</h1>
          <p className="text-gray-400 mt-2">Manage your privacy preferences and data</p>
        </div>

        <div className="space-y-8">
          <section id="privacy" className="bg-[#1a1a1a] border border-[#333] rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Cookie className="text-[#edb5b5]" size={24} />
              <h2 className="text-2xl font-semibold">Cookie Preferences</h2>
            </div>
            <p className="text-gray-400 mb-6">
              Manage your cookie and tracking preferences. Essential cookies are always required.
            </p>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Essential Cookies</h3>
                  <p className="text-sm text-gray-400">Required for the site to function</p>
                </div>
                <div className="text-gray-400">Always Active</div>
              </div>

              <Separator className="bg-[#333]" />

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Analytics Cookies</h3>
                  <p className="text-sm text-gray-400">Help us improve our service</p>
                </div>
                <Button
                  variant={consents.analytics ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleConsentUpdate('analytics', !consents.analytics)}
                  className={consents.analytics ? "bg-[#edb5b5] text-black hover:bg-[#f2c4c4]" : "border-gray-600"}
                >
                  {consents.analytics ? 'Enabled' : 'Disabled'}
                </Button>
              </div>

              <Separator className="bg-[#333]" />

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Marketing Cookies</h3>
                  <p className="text-sm text-gray-400">Used to show you relevant content</p>
                </div>
                <Button
                  variant={consents.marketing ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleConsentUpdate('marketing', !consents.marketing)}
                  className={consents.marketing ? "bg-[#edb5b5] text-black hover:bg-[#f2c4c4]" : "border-gray-600"}
                >
                  {consents.marketing ? 'Enabled' : 'Disabled'}
                </Button>
              </div>

              <Separator className="bg-[#333]" />

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Preference Cookies</h3>
                  <p className="text-sm text-gray-400">Remember your settings</p>
                </div>
                <Button
                  variant={consents.preferences ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleConsentUpdate('preferences', !consents.preferences)}
                  className={consents.preferences ? "bg-[#edb5b5] text-black hover:bg-[#f2c4c4]" : "border-gray-600"}
                >
                  {consents.preferences ? 'Enabled' : 'Disabled'}
                </Button>
              </div>
            </div>
          </section>

          <section className="bg-[#1a1a1a] border border-[#333] rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="text-[#edb5b5]" size={24} />
              <h2 className="text-2xl font-semibold">Your Data Rights (GDPR)</h2>
            </div>
            <p className="text-gray-400 mb-6">
              Under GDPR, you have the right to access, export, and delete your personal data.
            </p>

            <div className="space-y-4">
              <div className="flex items-start justify-between border border-[#333] rounded-lg p-4">
                <div className="flex-1">
                  <h3 className="font-medium mb-2">Export Your Data</h3>
                  <p className="text-sm text-gray-400 mb-4">
                    Download a copy of all your data in JSON format. This includes your documents,
                    labels, sharing history, and account information.
                  </p>
                  <Button
                    onClick={handleExportData}
                    variant="outline"
                    className="border-gray-600 text-white hover:bg-[#333]"
                  >
                    <Download size={16} className="mr-2" />
                    Export My Data
                  </Button>
                </div>
              </div>

              <div className="flex items-start justify-between border border-red-900/30 rounded-lg p-4 bg-red-950/20">
                <div className="flex-1">
                  <h3 className="font-medium mb-2 text-red-400">Delete My Account</h3>
                  <p className="text-sm text-gray-400 mb-4">
                    Permanently delete your account and all associated data. This action cannot be undone.
                    All your documents, labels, and shares will be permanently deleted.
                  </p>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="bg-red-600 hover:bg-red-700">
                        <Trash2 size={16} className="mr-2" />
                        Delete Account
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-[#1a1a1a] border-[#333] text-white">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-400">
                          This action cannot be undone. This will permanently delete your account
                          and remove all your data from our servers.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <div className="my-4">
                        <label className="text-sm text-gray-400 mb-2 block">
                          Type <span className="font-bold text-white">DELETE</span> to confirm:
                        </label>
                        <input
                          type="text"
                          value={deleteConfirmation}
                          onChange={(e) => setDeleteConfirmation(e.target.value)}
                          className="w-full px-3 py-2 bg-[#121212] border border-[#333] rounded text-white"
                          placeholder="DELETE"
                        />
                      </div>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="bg-[#121212] border-[#333] text-white hover:bg-[#333]">
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteAccount}
                          disabled={deleteConfirmation !== 'DELETE'}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Delete Account
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-[#1a1a1a] border border-[#333] rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">Legal Documents</h2>
            <div className="space-y-2">
              <a
                href="/privacy"
                className="block text-[#edb5b5] hover:underline"
              >
                Privacy Policy →
              </a>
              <a
                href="/terms"
                className="block text-[#edb5b5] hover:underline"
              >
                Terms of Service →
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
