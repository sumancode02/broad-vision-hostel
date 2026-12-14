import AcmeLogo from '@/app/ui/acme-logo';
import LoginForm from '@/app/ui/login-form';
import { Suspense } from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Login',
};

export default function LoginPage() {
  return (
    <main className="flex items-center justify-center md:h-screen bg-gray-50">
      <div className="relative mx-auto flex w-full max-w-[420px] flex-col space-y-3 p-4 md:-mt-24">
        <div className="flex h-24 w-full items-end rounded-lg bg-blue-600 p-4 md:h-32">
          <div className="w-full text-white">
            <AcmeLogo />
          </div>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}