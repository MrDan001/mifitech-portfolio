'use client';
// Path: app/builder/new/steps.tsx
import type { ReactNode } from 'react';
import styles from './wizard.module.css';
import { CATEGORIES, FONTS, PALETTES, STEPS, cleanSlug, filledServices } from './wizard-config';
import type { Errors, Service, StepId, WizardData } from './wizard-config';

/**
 * Stage 2 step bodies: working, simply styled inputs.
 * Stage 3 replaces this file with the designed screens and the live preview.
 */
export type StepContext = {
  data: WizardData;
  errors: Errors; // errors that are currently visible (touched fields only)
  set: (key: keyof WizardData, value: string) => void;
  setSlug: (value: string) => void;
  touch: (key: string) => void;
  setServices: (services: Service[]) => void;
  goTo: (index: number) => void;
};

function Field({ id, label, required = true, error, children }: { id: string; label: string; required?: boolean; error?: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.labelRow}>
        <span>{label}</span>
        <em>{required ? 'Required' : 'Optional'}</em>
      </label>
      {children}
      {error && (
        <p className={styles.errorText} id={id + '-error'} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function TextInput({ ctx, k, label, required = true, type = 'text', placeholder, autoComplete, maxLength }: { ctx: StepContext; k: keyof WizardData; label: string; required?: boolean; type?: string; placeholder?: string; autoComplete?: string; maxLength?: number }) {
  const error = ctx.errors[k as string];
  return (
    <Field id={'f-' + k} label={label} required={required} error={error}>
      <input
        id={'f-' + k}
        className={error ? styles.inputBad : styles.input}
        type={type}
        value={ctx.data[k] as string}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={maxLength}
        aria-invalid={!!error}
        aria-describedby={error ? 'f-' + k + '-error' : undefined}
        onChange={(e) => ctx.set(k, e.target.value)}
        onBlur={() => ctx.touch(k as string)}
      />
    </Field>
  );
}

export function StepBody({ id, ctx }: { id: StepId; ctx: StepContext }) {
  const { data, errors } = ctx;

  if (id === 'basics') {
    return (
      <div className={styles.fields}>
        <TextInput ctx={ctx} k="name" label="Business name" placeholder="e.g. Grace Bakery" autoComplete="organization" maxLength={70} />
        <Field id="f-slug" label="Your free MifiTech address" error={errors.slug}>
          <div className={styles.slugBox + (errors.slug ? ' ' + styles.slugBad : '')}>
            <input id="f-slug" value={data.slug} placeholder="gracebakery" aria-invalid={!!errors.slug} aria-describedby={errors.slug ? 'f-slug-error' : undefined} onChange={(e) => ctx.setSlug(cleanSlug(e.target.value))} onBlur={() => ctx.touch('slug')} />
            <span>.mifitech.top</span>
          </div>
        </Field>
        <TextInput ctx={ctx} k="city" label="Which town or city are you in?" placeholder="e.g. Port Harcourt" autoComplete="address-level2" maxLength={60} />
      </div>
    );
  }

  if (id === 'category') {
    return (
      <div>
        <div className={styles.cardGrid} role="group" aria-label="Business category">
          {CATEGORIES.map((c) => {
            const on = data.industry === c.name;
            return (
              <button
                type="button"
                key={c.name}
                className={on ? styles.choiceOn : styles.choice}
                aria-pressed={on}
                onClick={() => {
                  ctx.set('industry', c.name);
                  ctx.touch('industry');
                }}
              >
                <b>{c.name}</b>
                <small>{c.note}</small>
              </button>
            );
          })}
        </div>
        {errors.industry && (
          <p className={styles.errorText} role="alert">
            {errors.industry}
          </p>
        )}
      </div>
    );
  }

  if (id === 'contact') {
    return (
      <div className={styles.fields}>
        <TextInput ctx={ctx} k="phone" label="Phone number" type="tel" placeholder="+234 801 234 5678" autoComplete="tel" maxLength={25} />
        <TextInput ctx={ctx} k="whatsapp" label="WhatsApp number" required={false} type="tel" placeholder="Leave empty to use your phone number" maxLength={25} />
        <TextInput ctx={ctx} k="email" label="Business email" type="email" placeholder="name@business.com" autoComplete="email" maxLength={120} />
        <TextInput ctx={ctx} k="address" label="Business address" placeholder="Street, area, city" autoComplete="street-address" maxLength={160} />
      </div>
    );
  }

  if (id === 'offerings') {
    const list = data.services;
    const update = (i: number, patch: Partial<Service>) => ctx.setServices(list.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
    return (
      <div className={styles.fields}>
        {list.map((s, i) => (
          <fieldset key={i} className={styles.itemBox}>
            <legend>Item {i + 1}</legend>
            <div className={styles.itemRow}>
              <label className={styles.field}>
                <span className={styles.labelRow}>Name</span>
                <input className={styles.input} value={s.name} maxLength={80} placeholder="e.g. Celebration cakes" onChange={(e) => update(i, { name: e.target.value })} onBlur={() => ctx.touch('services')} />
              </label>
              <label className={styles.field}>
                <span className={styles.labelRow}>Price (₦)</span>
                <input className={styles.input} value={s.price} maxLength={30} placeholder="25,000" inputMode="numeric" onChange={(e) => update(i, { price: e.target.value })} />
              </label>
            </div>
            <label className={styles.field}>
              <span className={styles.labelRow}>Short description</span>
              <input className={styles.input} value={s.description} maxLength={160} placeholder="One line about it" onChange={(e) => update(i, { description: e.target.value })} />
            </label>
            {list.length > 1 && (
              <button type="button" className={styles.ghostSmall} onClick={() => ctx.setServices(list.filter((_, idx) => idx !== i))}>
                Remove item {i + 1}
              </button>
            )}
          </fieldset>
        ))}
        {list.length < 12 && (
          <button type="button" className={styles.ghost} onClick={() => ctx.setServices([...list, { name: '', price: '', description: '' }])}>
            + Add another item
          </button>
        )}
        {errors.services && (
          <p className={styles.errorText} role="alert">
            {errors.services}
          </p>
        )}
      </div>
    );
  }

  if (id === 'look') {
    return (
      <div className={styles.fields}>
        <div>
          <div className={styles.labelRow}>
            <b>Brand palette</b>
            <em>Required</em>
          </div>
          <div className={styles.cardGrid} role="group" aria-label="Brand palette">
            {PALETTES.map((p) => {
              const on = data.paletteId === p.id;
              return (
                <button type="button" key={p.id} className={on ? styles.choiceOn : styles.choice} aria-pressed={on} onClick={() => { ctx.set('paletteId', p.id); ctx.touch('paletteId'); }}>
                  <span className={styles.swatches} aria-hidden="true">
                    {[p.primary, p.accent, p.background, p.ink].map((c) => (
                      <i key={c} style={{ background: c }} />
                    ))}
                  </span>
                  <b>{p.name}</b>
                </button>
              );
            })}
          </div>
          {errors.paletteId && <p className={styles.errorText} role="alert">{errors.paletteId}</p>}
        </div>
        <div>
          <div className={styles.labelRow}>
            <b>Font style</b>
            <em>Required</em>
          </div>
          <div className={styles.cardGrid} role="group" aria-label="Font style">
            {FONTS.map((f) => {
              const on = data.fontId === f.id;
              return (
                <button type="button" key={f.id} className={on ? styles.choiceOn : styles.choice} aria-pressed={on} onClick={() => { ctx.set('fontId', f.id); ctx.touch('fontId'); }}>
                  <span className={styles.fontSample} style={{ fontFamily: f.stack }} aria-hidden="true">Aa</span>
                  <b>{f.name}</b>
                  <small>{f.note}</small>
                </button>
              );
            })}
          </div>
          {errors.fontId && <p className={styles.errorText} role="alert">{errors.fontId}</p>}
        </div>
      </div>
    );
  }

  if (id === 'story') {
    const about = data.about.trim().length;
    return (
      <div className={styles.fields}>
        <TextInput ctx={ctx} k="tagline" label="Your tagline" placeholder="e.g. Freshly baked, every morning." maxLength={60} />
        <p className={styles.counter}>{data.tagline.trim().length} of 60 characters</p>
        <Field id="f-about" label="About your business" error={errors.about}>
          <textarea
            id="f-about"
            className={errors.about ? styles.inputBad : styles.input}
            rows={5}
            maxLength={400}
            value={data.about}
            aria-invalid={!!errors.about}
            aria-describedby={errors.about ? 'f-about-error' : undefined}
            onChange={(e) => ctx.set('about', e.target.value)}
            onBlur={() => ctx.touch('about')}
          />
        </Field>
        <p className={styles.counter}>{about} of 400 characters (minimum 40)</p>
        <TextInput ctx={ctx} k="instagram" label="Instagram handle" required={false} placeholder="@yourbusiness" maxLength={31} />
      </div>
    );
  }

  // review
  const palette = PALETTES.find((p) => p.id === data.paletteId);
  const font = FONTS.find((f) => f.id === data.fontId);
  const rows: { label: string; value: ReactNode; step: number }[] = [
    { label: 'BUSINESS', value: data.name + ' · ' + data.slug + '.mifitech.top · ' + data.city, step: 0 },
    { label: 'CATEGORY', value: data.industry, step: 1 },
    { label: 'CONTACT', value: [data.phone, data.email, data.address].join(' · '), step: 2 },
    { label: 'OFFERINGS', value: filledServices(data.services).map((s) => s.name.trim()).join(', '), step: 3 },
    { label: 'LOOK & FEEL', value: (palette?.name || '') + ' · ' + (font?.name || ''), step: 4 },
    { label: 'STORY', value: data.tagline, step: 5 },
  ];
  return (
    <div className={styles.review}>
      {rows.map((r) => (
        <div className={styles.reviewRow} key={r.label}>
          <div>
            <p>{r.label}</p>
            <div>{r.value}</div>
          </div>
          <button type="button" className={styles.ghostSmall} onClick={() => ctx.goTo(r.step)} aria-label={'Edit ' + STEPS[r.step].label}>
            Edit
          </button>
        </div>
      ))}
    </div>
  );
}

