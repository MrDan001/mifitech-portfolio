// Path: app/builder/reset-password/page.tsx
import type { Metadata } from 'next';
import AuthRecovery from '../AuthRecovery';

export const metadata: Metadata = { title: 'Choose a new password | MifiTech Website Builder', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export default function ResetPasswordPage() { return <AuthRecovery mode="reset" />; }
