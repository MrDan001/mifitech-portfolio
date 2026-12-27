// Path: app/builder/forgot-password/page.tsx
import type { Metadata } from 'next';
import AuthRecovery from '../AuthRecovery';

export const metadata: Metadata = { title: 'Reset your password | MifiTech Website Builder', robots: { index: false, follow: false } };
export default function ForgotPasswordPage() { return <AuthRecovery mode="forgot" />; }
