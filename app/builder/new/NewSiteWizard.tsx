'use client';
// Path: app/builder/new/NewSiteWizard.tsx
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import styles from './wizard.module.css';
import { display } from '../../fonts';
import { wzBody, wzRounded, wzSerif } from './fonts';
import Preview from './Preview';
import { StepBody } from './steps';
import type { StepContext } from './steps';
import { EMPTY_DATA, FIELD_LABELS, REQUIRED, STEPS, filledServices, industryCopy, sanitizeData, slugFromName, validateStep } from './wizard-config';
import type { Errors, Service, WizardData } from './wizard-config';

const STORAGE_KEY = 'mifitech.builder.wizard.v1';
const LAST = STEPS.length - 1;

const Check = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export default function NewSiteWizard() {
  const [data, setData] = useState<WizardData>(EMPTY_DATA);
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [slugEdited, setSlugEdited] = useState(false);
  const [takenSlugs, setTakenSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prevStep = useRef(0);

  // Errors for a step, including addresses the server already told us are taken.
  const errorsFor = (index: number, d: WizardData): Errors => {
    const e = validateStep(STEPS[index].id, d);
    if (index === 0 && !e.slug && takenSlugs.includes(d.slug)) e.slug = 'That address is already taken. Try another one.';
    return e;
  };

  // Restore saved progress (client only, so server and browser markup match).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const d = sanitizeData(saved?.data);
        let reach = LAST;
        for (let i = 0; i < LAST; i++) {
          if (Object.keys(validateStep(STEPS[i].id, d)).length) {
            reach = i;
            break;
          }
        }
        const wanted = Number.isInteger(saved?.step) ? Number(saved.step) : 0;
        setData(d);
        setSlugEdited(!!saved?.slugEdited);
        const restored = Math.max(0, Math.min(wanted, reach));
        prevStep.current = restored;
        setStep(restored);
      }
    } catch {
      /* private mode or corrupt data: start fresh */
    }
    setReady(true);
  }, []);

  // Save progress on every change after the first restore.
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, data, step, slugEdited }));
    } catch {
      /* storage unavailable: the wizard still works, it just will not remember */
    }
  }, [data, step, slugEdited, ready]);

  // Move focus to the step heading when the step changes.
  useEffect(() => {
    if (prevStep.current === step) return;
    prevStep.current = step;
    headingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  const allErrors = errorsFor(step, data);
  const complete = Object.keys(allErrors).length === 0;
  const visibleErrors: Errors = {};
  Object.keys(allErrors).forEach((k) => {
    if (touched[k]) visibleErrors[k] = allErrors[k];
  });

  // The furthest step the user may open: the first one that still has errors.
  let maxStep = LAST;
  for (let i = 0; i < LAST; i++) {
    if (Object.keys(errorsFor(i, data)).length) {
      maxStep = i;
      break;
    }
  }

  const requiredKeys = REQUIRED[STEPS[step].id];
  const requiredDone = requiredKeys.filter((k) => !allErrors[k]).length;
  const problemLabels = Object.keys(allErrors).map((k) => (k === 'services' ? 'At least one ' + industryCopy(data.industry).offeringSingular : FIELD_LABELS[k] || k));

  const ctx: StepContext = {
    data,
    errors: visibleErrors,
    set: (key, value) =>
      setData((d) => {
        const next = { ...d, [key]: value };
        if (key === 'name' && !slugEdited) next.slug = slugFromName(value);
        return next;
      }),
    setSlug: (value) => {
      setSlugEdited(value !== '');
      setData((d) => ({ ...d, slug: value === '' ? slugFromName(d.name) : value }));
    },
    touch: (key) => setTouched((t) => (t[key] ? t : { ...t, [key]: true })),
    setServices: (services: Service[]) => setData((d) => ({ ...d, services })),
    goTo: (index) => {
      if (index >= 0 && index <= maxStep) setStep(index);
    },
  };

  async function create() {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/builder/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, services: filledServices(data.services) }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 401) {
        window.location.href = '/builder/login';
        return;
      }
      if (!response.ok) {
        const text = String(result.error || 'Could not create your website.');
        if (response.status === 409 || /already taken/i.test(text)) {
          setTakenSlugs((t) => [...t, data.slug]);
          setTouched((t) => ({ ...t, slug: true }));
          setStep(0);
        }
        if (response.status === 400 && typeof result.field === 'string') {
          // The server found a problem the browser missed: take the user to the step that owns that field.
          const owner = STEPS.findIndex((st, i) => i < LAST && result.field in validateStep(st.id, data));
          if (owner >= 0) {
            setTouched((t) => ({ ...t, [result.field]: true }));
            setStep(owner);
          }
        }
        setMessage(text);
        return;
      }
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      window.location.href = '/builder/sites/' + result.id + '/editor';
    } catch {
      setMessage('We could not reach the server. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!complete) {
      // Reveal every problem on this step and jump to the first one.
      setTouched((t) => {
        const next = { ...t };
        REQUIRED[STEPS[step].id].forEach((k) => (next[k] = true));
        Object.keys(allErrors).forEach((k) => (next[k] = true));
        return next;
      });
      const first = Object.keys(allErrors)[0];
      if (first) document.getElementById('f-' + first)?.focus();
      return;
    }
    setMessage('');
    if (step < LAST) setStep(step + 1);
    else void create();
  }

  const current = STEPS[step];
  const copy = industryCopy(data.industry);
  const stepTitle = current.id === 'offerings' ? 'Add your ' + copy.offeringLabel.toLowerCase() : current.title;
  const stepSubtitle = current.id === 'offerings' ? 'Add your ' + copy.offeringLabel.toLowerCase() + '. This step is optional. You can skip it and add them later in the editor.' : current.subtitle;
  const isReview = step === LAST;

  return (
    <main className={[styles.shell, display.variable, wzBody.variable, wzSerif.variable, wzRounded.variable].join(' ')}>
      <header className={styles.top}>
        <Link href="/website-builder" className={styles.brand}>
          Mifi<span>Tech</span> <small>BUILDER</small>
        </Link>
        <Link href="/builder/dashboard" className={styles.ghost}>
          Save &amp; exit
        </Link>
      </header>

      <nav className={styles.stepper} aria-label="Website setup steps">
        {STEPS.map((s, i) => {
          const state = i < step ? 'done' : i === step ? 'cur' : 'todo';
          const canOpen = i <= maxStep && i !== step;
          return (
            <div className={styles.stepGroup} key={s.id}>
              <button
                type="button"
                className={styles.stepItem + ' ' + styles[state]}
                disabled={!canOpen}
                aria-current={i === step ? 'step' : undefined}
                onClick={() => setStep(i)}
              >
                <span className={styles.stepDot}>{i < step ? <Check /> : i + 1}</span>
                <b>{s.label}</b>
              </button>
              {i < LAST && <span className={styles.stepLine + (i < step ? ' ' + styles.lineDone : '')} />}
            </div>
          );
        })}
      </nav>
      <div className={styles.stepperMobile} aria-label={`Step ${step + 1} of ${STEPS.length}: ${current.label}`}>
        <div className={styles.mobileStepMeta}>
          <span className={styles.mobileStepNumber}>STEP {step + 1} <i>OF {STEPS.length}</i></span>
          <b>{current.label}</b>
        </div>
        <div className={styles.bar} role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-label="Setup progress">
          <i style={{ width: ((step + 1) / STEPS.length) * 100 + '%' }} />
        </div>
      </div>

      <div className={styles.main}>
        <form className={styles.card} onSubmit={onSubmit} noValidate>
          <div className={styles.cardMeta}>
            <span className={styles.eyebrow}>{current.label}</span>
            <span className={styles.savedHint}><Check /> Progress saved on this device</span>
          </div>
          <h1 ref={headingRef} tabIndex={-1} className={styles.h1}>
            {stepTitle}
          </h1>
          <p className={styles.sub}>{stepSubtitle}</p>

          <StepBody id={current.id} ctx={ctx} />

          {message && (
            <p className={styles.formMessage} role="alert">
              {message}
            </p>
          )}

          <div className={styles.footer}>
            {step === 0 ? (
              <Link href="/builder/dashboard" className={styles.ghost}>
                Back to dashboard
              </Link>
            ) : (
              <button type="button" className={styles.ghost} onClick={() => setStep(step - 1)}>
                ← Back
              </button>
            )}
            <div className={styles.footerRight}>
              {isReview ? (
                <span className={styles.pillOk}>
                  <Check /> All {LAST} steps complete
                </span>
              ) : (
                <span className={complete ? styles.pillOk : styles.pillWait}>
                  {complete ? <Check /> : null}
                  {requiredDone} of {requiredKeys.length} required done
                </span>
              )}
              <button type="submit" className={complete ? (isReview ? styles.createBtn : styles.primary) : styles.primaryOff} aria-disabled={!complete || busy}>
                {isReview ? (busy ? 'Creating…' : 'Create my website') : current.id === 'offerings' && filledServices(data.services).length === 0 ? 'Skip for now →' : 'Continue →'}
              </button>
            </div>
          </div>
          {!complete && !isReview && (
            <p className={styles.hint} aria-live="polite">
              Still needed: {problemLabels.join(', ')}.
            </p>
          )}
        </form>
        <Preview stepIndex={step} data={data} />
        <button type="button" className={styles.previewJump} onClick={() => document.getElementById('wizard-preview')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>See your website preview ↓</button>
      </div>
    </main>
  );
}
