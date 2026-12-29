'use client';
// Path: app/builder/new/steps.tsx
import { useState } from 'react';
import type { ReactNode } from 'react';
import styles from './wizard.module.css';
import { CATEGORIES, FONTS, PALETTES, STEPS, cleanSlug, filledServices, formatPrice, industryCopy, STORY_HINTS } from './wizard-config';
import type { Errors, Service, StepId, WizardData } from './wizard-config';

export type StepContext = {
  data: WizardData;
  errors: Errors; // errors that are currently visible (touched fields only)
  set: (key: keyof WizardData, value: string) => void;
  setSlug: (value: string) => void;
  touch: (key: string) => void;
  setServices: (services: Service[]) => void;
  goTo: (index: number) => void;
};

const Check = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const Svg = ({ children }: { children: ReactNode }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const CATEGORY_ICONS: Record<string, ReactNode> = {
  'General Business': (
    <Svg>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </Svg>
  ),
  'Retail & Ecommerce': (
    <Svg>
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </Svg>
  ),
  'Professional Services': (
    <Svg>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </Svg>
  ),
  'Food & Hospitality': (
    <Svg>
      <path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z" />
      <path d="M17 10h2a2 2 0 0 1 0 4h-2" />
      <path d="M8 3v2M12 3v2" />
    </Svg>
  ),
  'Beauty & Wellness': (
    <Svg>
      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
    </Svg>
  ),
  'Real Estate': (
    <Svg>
      <path d="M3 11l9-8 9 8" />
      <path d="M5 10v10h14V10" />
    </Svg>
  ),
  Education: (
    <Svg>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c3 2 9 2 12 0v-5" />
    </Svg>
  ),
  Technology: (
    <Svg>
      <path d="M8 8l-4 4 4 4M16 8l4 4-4 4" />
    </Svg>
  ),
};

function Field({ id, label, required = true, error, hint, children }: { id: string; label: string; required?: boolean; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.labelRow}>
        <span>{label}</span>
        <em>{required ? 'Required' : 'Optional'}</em>
      </label>
      {children}
      {hint && !error && <p className={styles.fieldHint}>{hint}</p>}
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

async function compressOfferingImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read image.'));
    reader.onerror = () => reject(new Error('Could not read image.'));
    reader.readAsDataURL(file);
  });
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This image could not be opened.'));
    img.src = source;
  });
  const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Image processing is not available on this device.');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  let result = canvas.toDataURL('image/jpeg', 0.76);
  if (result.length > 260000) result = canvas.toDataURL('image/jpeg', 0.48);
  if (result.length > 300000) throw new Error('That image is too large. Please choose a smaller image.');
  return result;
}

/** Step 4: saved items on top, a small "add an item" form below. */
function Offerings({ ctx }: { ctx: StepContext }) {
  const { data, errors } = ctx;
  const [draft, setDraft] = useState<Service>({ name: '', price: '', description: '', image: '' });
  const [draftError, setDraftError] = useState('');
  const saved = data.services.filter((s) => s.name.trim().length > 0);
  const copy = industryCopy(data.industry);

  const add = () => {
    if (draft.name.trim().length < 2) {
      setDraftError('Enter an item name (at least 2 characters).');
      return;
    }
    if (saved.length >= 12) {
      setDraftError('You can add up to 12 items here. More can be added in the editor.');
      return;
    }
    setDraftError('');
    ctx.setServices([...saved, { name: draft.name.trim(), price: draft.price.trim(), description: draft.description.trim() }]);
    ctx.touch('services');
    setDraft({ name: '', price: '', description: '', image: '' });
  };
  const edit = (i: number) => {
    const item = saved[i];
    ctx.setServices(saved.filter((_, idx) => idx !== i));
    setDraft(item);
    setDraftError('');
  };
  const enterToAdd = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      add();
    }
  };

  return (
    <div className={styles.fields} style={{ gap: 12 }}>
      {saved.length === 0 && <p className={styles.emptyBox}>No {copy.offeringSingular}s added yet. This is optional. Add one below, or skip for now.</p>}
      {draft.name.trim().length > 0 && <p className={styles.emptyBox} role="status">Press “+ Add {copy.offeringSingular}” to save it before you continue.</p>}
      {saved.map((s, i) => (
        <div className={styles.itemCard} key={i + s.name}>
          <span className={styles.grip} aria-hidden="true">
            ⋮⋮
          </span>
          {s.image ? <img className={styles.thumbImage} src={s.image} alt={s.name + " " + copy.offeringSingular} /> : <span className={styles.thumb} aria-hidden="true" />}
          <div className={styles.itemText}>
            <b>{s.name}</b>
            {s.description && <p>{s.description}</p>}
          </div>
          {s.price && <b className={styles.itemPrice}>{formatPrice(s.price)}</b>}
          <button type="button" className={styles.ghostSmall} onClick={() => edit(i)} aria-label={'Edit ' + s.name}>
            Edit
          </button>
          <button type="button" className={styles.ghostSmall} onClick={() => ctx.setServices(saved.filter((_, idx) => idx !== i))} aria-label={'Remove ' + s.name}>
            Remove
          </button>
        </div>
      ))}

      <div className={styles.addBox}>
        <b>{saved.length ? 'Add another ' + copy.offeringSingular : 'Add a ' + copy.offeringSingular}</b>
        <div className={styles.itemRow}>
          <label className={styles.field}>
            <span>{copy.offeringSingular.charAt(0).toUpperCase()+copy.offeringSingular.slice(1)} name</span>
            <input id="f-draft-name" className={styles.input} value={draft.name} maxLength={80} placeholder={copy.itemPlaceholder} onChange={(e) => setDraft({ ...draft, name: e.target.value })} onKeyDown={enterToAdd} />
          </label>
          <label className={styles.field}>
            <span>{copy.priceLabel} (₦)</span>
            <input className={styles.input} value={draft.price} maxLength={30} placeholder={['Real Estate', 'Professional Services', 'Technology'].includes(data.industry) ? 'e.g. 35,000,000 or 850,000/year' : 'e.g. 1,000'} inputMode={['Real Estate', 'Professional Services', 'Technology'].includes(data.industry) ? 'text' : 'numeric'} onChange={(e) => setDraft({ ...draft, price: e.target.value })} onKeyDown={enterToAdd} />
          </label>
        </div>
        <label className={styles.imageUpload}>
          <span className={styles.imageUploadLabel}>{copy.offeringSingular.charAt(0).toUpperCase()+copy.offeringSingular.slice(1)} image <em>Optional</em></span>
          <input
            type="file"
            accept="image/*"
            aria-label="Optional image for this item"
            onChange={async (event) => {
              const input = event.currentTarget;
              const file = input.files?.[0];
              if (!file) return;
              try {
                const image = await compressOfferingImage(file);
                setDraft((current) => ({ ...current, image }));
                setDraftError('');
              } catch (error) {
                setDraftError(error instanceof Error ? error.message : 'Could not use that image.');
              } finally {
                input.value = '';
              }
            }}
          />
          {draft.image && <span className={styles.imageUploadPreview}><img src={draft.image} alt="Selected item" /><button type="button" className={styles.ghostSmall} onClick={() => setDraft((current) => ({ ...current, image: '' }))}>Remove image</button></span>}
          <small>Add a photo for this {copy.offeringSingular}. You can skip this.</small>
        </label>
        <div className={styles.addRow}>
          <label className={styles.field} style={{ flex: '1 1 220px' }}>
            <span>{copy.descriptionLabel}</span>
            <input className={styles.input} value={draft.description} maxLength={160} placeholder="A useful detail for customers" onChange={(e) => setDraft({ ...draft, description: e.target.value })} onKeyDown={enterToAdd} />
          </label>
          <button type="button" className={styles.ghost} onClick={add}>
            + Add {copy.offeringSingular}
          </button>
        </div>
        {draftError && (
          <p className={styles.errorText} role="alert">
            {draftError}
          </p>
        )}
      </div>

      {errors.services && (
        <p className={styles.errorText} role="alert">
          {errors.services}
        </p>
      )}
    </div>
  );
}

export function StepBody({ id, ctx }: { id: StepId; ctx: StepContext }) {
  const { data, errors } = ctx;

  if (id === 'basics') {
    return (
      <div className={styles.fields}>
        <TextInput ctx={ctx} k="name" label="Business name" placeholder="e.g. Grace Bakery" autoComplete="organization" maxLength={70} />
        <Field id="f-slug" label="Your free MifiTech address" error={errors.slug} hint="Letters, numbers and hyphens. We check it’s free when you create the site.">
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
                <span className={styles.catIcon}>{CATEGORY_ICONS[c.name]}</span>
                <b>{c.name}</b>
                <small>{c.note}</small>
                {on && (
                  <span className={styles.tick}>
                    <Check />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {errors.industry && (
          <p className={styles.errorText} role="alert" style={{ marginTop: 12 }}>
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

  if (id === 'offerings') return <Offerings ctx={ctx} />;

  if (id === 'look') {
    return (
      <div className={styles.fields} style={{ gap: 24 }}>
        <div>
          <div className={styles.labelRow}>
            <b>Brand palette</b>
            <em>Required</em>
          </div>
          <div className={styles.cardGrid} role="group" aria-label="Brand palette">
            {PALETTES.map((p) => {
              const on = data.paletteId === p.id;
              return (
                <button
                  type="button"
                  key={p.id}
                  className={(on ? styles.choiceOn : styles.choice) + ' ' + styles.compact}
                  aria-pressed={on}
                  onClick={() => {
                    ctx.set('paletteId', p.id);
                    ctx.touch('paletteId');
                  }}
                >
                  <span className={styles.swatches} aria-hidden="true">
                    {[p.primary, p.accent, p.background, p.ink].map((c) => (
                      <i key={c} style={{ background: c }} />
                    ))}
                  </span>
                  <b>{p.name}</b>
                  {on && (
                    <span className={styles.tick}>
                      <Check />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {errors.paletteId && (
            <p className={styles.errorText} role="alert" style={{ marginTop: 10 }}>
              {errors.paletteId}
            </p>
          )}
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
                <button
                  type="button"
                  key={f.id}
                  className={(on ? styles.choiceOn : styles.choice) + ' ' + styles.compact}
                  aria-pressed={on}
                  onClick={() => {
                    ctx.set('fontId', f.id);
                    ctx.touch('fontId');
                  }}
                >
                  <span className={styles.fontSample} style={{ fontFamily: f.stack }} aria-hidden="true">
                    Aa
                  </span>
                  <b>{f.name}</b>
                  <small>{f.note}</small>
                </button>
              );
            })}
          </div>
          {errors.fontId && (
            <p className={styles.errorText} role="alert" style={{ marginTop: 10 }}>
              {errors.fontId}
            </p>
          )}
        </div>

        <div className={styles.logoBox}>
          <span className={styles.logoIcon} aria-hidden="true">
            <Svg>
              <path d="M12 16V4M7 9l5-5 5 5" />
              <path d="M4 20h16" />
            </Svg>
          </span>
          <div>
            <b>
              Your logo <span>(optional)</span>
            </b>
            <p>You can upload your logo in the editor after your site is created. Until then we’ll show your business name as a text logo.</p>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'story') {
    const about = data.about.trim().length;
    return (
      <div className={styles.fields}>
        <TextInput ctx={ctx} k="tagline" label="Your tagline" placeholder={(STORY_HINTS[data.industry] || STORY_HINTS['General Business']).tagline} maxLength={60} />
        <p className={styles.counter}>{data.tagline.trim().length} of 60 characters. A short line that becomes your homepage headline.</p>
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
            placeholder={(STORY_HINTS[data.industry] || STORY_HINTS['General Business']).about}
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
    {
      label: 'CONTACT',
      value: (
        <>
          {data.phone} · {data.email}
          <br />
          {data.address}
        </>
      ),
      step: 2,
    },
    { label: 'OFFERINGS', value: filledServices(data.services).map((s) => s.name.trim()).join(', '), step: 3 },
    {
      label: 'LOOK & FEEL',
      value: (
        <>
          {palette && (
            <span className={styles.dots} aria-hidden="true">
              {[palette.primary, palette.accent, palette.background, palette.ink].map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </span>
          )}
          {(palette?.name || '') + ' · ' + (font?.name || '')}
        </>
      ),
      step: 4,
    },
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
