import type { VTCApplication } from '../../types'

/* ── Document print helper ────────────────────────────────────────── */
function printDocument(url: string, label: string) {
  if (!url) return
  
  // Proxy local VTC relative files through our `/api/files/...` and `/api/private/files/...` routes
  let finalUrl = url
  if (url.startsWith('/files/') || url.startsWith('/private/files/')) {
    finalUrl = `/api${url}`
  }

  // Create an iframe to print the document silently
  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)

  const isImage = /\.(jpe?g|png|gif|webp)$/i.test(finalUrl)

  if (isImage) {
    iframe.srcdoc = `
      <html>
        <head>
          <title>${label}</title>
          <style>
            body { margin: 0; display: flex; justify-content: center; align-items: center; height: 100vh; }
            img { max-width: 100%; max-height: 100%; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${finalUrl}" onload="window.print(); setTimeout(() => { window.frameElement.remove(); }, 1000);" />
        </body>
      </html>
    `
  } else {
    // For PDF and other documents: Set source and trigger print when loaded
    iframe.src = finalUrl
    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus()
        iframe.contentWindow?.print()
        setTimeout(() => {
          iframe.remove()
        }, 3000)
      } catch (err) {
        console.error('Direct print failed, opening in new tab', err)
        const win = window.open(finalUrl, '_blank')
        if (win) {
          win.onload = () => {
            win.print()
          }
        }
        iframe.remove()
      }
    }
  }
}

/* ── Document preview helper ──────────────────────────────────────── */
export function DocLink({ url, label }: { url: string; label: string }) {
  if (!url) return <span style={{ color: 'var(--text-muted)' }}>Not provided</span>
  
  // Proxy local VTC relative files through our `/api/files/...` and `/api/private/files/...` routes
  let finalUrl = url
  if (url.startsWith('/files/') || url.startsWith('/private/files/')) {
    finalUrl = `/api${url}`
  }

  const isImage = /\.(jpe?g|png|gif|webp)$/i.test(finalUrl)
  const isPdf   = !isImage && !!finalUrl
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem', width: '100%' }}>
      {isImage && (
        <a href={finalUrl} target="_blank" rel="noopener noreferrer">
          <img
            src={finalUrl}
            alt={label}
            style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 6, border: '1px solid var(--border)', objectFit: 'contain' }}
          />
        </a>
      )}
      {isPdf && (
        <div 
          onClick={() => window.open(finalUrl, '_blank')}
          style={{ 
            width: '100%', 
            minHeight: '220px', 
            borderRadius: '12px', 
            border: '1px dashed #cbd5e1', 
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            position: 'relative',
            overflow: 'hidden',
          }}
          className="group hover:border-solid hover:border-emerald-500 hover:shadow-md hover:bg-white"
        >
          {/* Rounded secure verification badge at top of preview */}
          <div style={{
            position: 'absolute',
            top: '0.75rem',
            background: '#e6f4ea',
            color: '#137333',
            fontSize: '0.65rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            padding: '3px 10px',
            borderRadius: '99px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            boxShadow: '0 1px 2px rgba(19,115,51,0.05)'
          }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#137333', display: 'inline-block' }}></span>
            Registry Sync
          </div>

          {/* Decorative PDF Icon */}
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '14px',
            background: '#fee2e2',
            color: '#dc2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '0.75rem',
            marginTop: '0.5rem',
            boxShadow: '0 4px 12px rgba(220, 38, 38, 0.12)'
          }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
          
          <span style={{ fontWeight: 700, fontSize: '0.825rem', color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.3px', margin: '0.2rem 0' }}>
            {label}
          </span>
          <span style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'monospace', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', background: '#e2e8f0', padding: '2px 8px', borderRadius: '4px' }}>
            {finalUrl.split('/').pop() || 'document.pdf'}
          </span>
          
          <div style={{
            marginTop: '0.8rem',
            fontSize: '0.75rem',
            color: '#2563eb',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem'
          }}>
            <span>Click to interact & open full document</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transform group-hover:translate-x-1 transition-transform">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </div>
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <a
          href={finalUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem', fontSize: '.85rem', color: 'var(--primary)', fontWeight: 600 }}
        >
          {isPdf ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
              <line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/><polyline points="9 9 10 9"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
          )}
          {isImage ? 'Open image' : 'Open / download'}
        </a>

        <button
          type="button"
          onClick={() => printDocument(url, label)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '.4rem',
            fontSize: '.85rem',
            color: '#16a34a',
            fontWeight: 600,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            textAlign: 'left'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          Print
        </button>
      </div>
    </div>
  )
}

/* ── View modal body ──────────────────────────────────────────────── */
export function AppDetailBody({ app }: { app: VTCApplication }) {
  const fullName = [app.first_name, app.middle_name, app.last_name].filter(Boolean).join(' ')
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', fontSize: '.875rem' }}>

      {/* Personal */}
      <section>
        <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '.6rem', textTransform: 'uppercase', fontSize: '.75rem', letterSpacing: '.06em' }}>Personal Information</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '.75rem' }}>
          <Field label="Full Name"      value={fullName} />
          <Field label="Phone"          value={app.phone_number} />
          <Field label="Email"          value={app.email} />
          <Field label="Qualification"  value={app.highest_academic_qualification} />
          <Field label="Disability"     value={app.if_yes_choose_the_type_of_disability ? `${app.do_you_have_any_form_of_disability} (${app.if_yes_choose_the_type_of_disability})` : app.do_you_have_any_form_of_disability} />
          <Field label="County" value={app.county} />
          {app.sub_county && <Field label="Sub-County" value={app.sub_county} />}
          {(app.vtc_wards || app.ward) && <Field label="Ward" value={app.vtc_wards || app.ward} />}
        </div>
      </section>

      {/* Emergency contact */}
      <section>
        <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '.6rem', textTransform: 'uppercase', fontSize: '.75rem', letterSpacing: '.06em' }}>Emergency Contact</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '.75rem' }}>
          <Field label="Contact Person" value={app.contact_person} />
          <Field label="Relationship"   value={app.relationship} />
          <Field label="Contact Phone"  value={app.contact_phone_number} />
        </div>
      </section>

      {/* Course / VTC */}
      <section>
        <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '.6rem', textTransform: 'uppercase', fontSize: '.75rem', letterSpacing: '.06em' }}>Course Application</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '.75rem' }}>
          <Field label="VTC Centre"    value={app.vtc_center} />
          <Field label="Course"        value={app.vtc_course ?? app.vtc_center_to_course_mapping} />
          <Field label="Intake"        value={app.intake} />
          <Field label="KCPE/KCSE Grade Test" value={app.government_grade_test_level} />
          {app.vtc_sub_county && <Field label="VTC Sub-County" value={app.vtc_sub_county} />}
          {app.vtc_ward       && <Field label="VTC Ward"       value={app.vtc_ward} />}
        </div>
      </section>

      {/* Documents */}
      <section>
        <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '.75rem', textTransform: 'uppercase', fontSize: '.75rem', letterSpacing: '.06em' }}>Attached Documents</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
          <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '1rem' }}>
            <p style={{ fontWeight: 600, marginBottom: '.5rem', color: 'var(--text-muted)', fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>National ID / Birth Certificate</p>
            <DocLink url={app.national_identification_card_or_birth_certificate ?? ''} label="National ID or Birth Certificate" />
          </div>
          <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '1rem' }}>
            <p style={{ fontWeight: 600, marginBottom: '.5rem', color: 'var(--text-muted)', fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>
              {app.highest_academic_qualification ? `${app.highest_academic_qualification} Certificate` : 'Highest Academic Certificate'}
            </p>
            <DocLink
              url={
                app.kcpe_certificate_attachment ||
                app.kcse_certificate_attachment ||
                app.attach_artisan_certificate ||
                app.attach_craft_certificate ||
                app.diploma_certificate ||
                app.attach_bachelor_degree_certificate ||
                app.attach_masters_degree_certificate ||
                app.attach_doctorate_degree_certificate ||
                app.attach_degree_certificate ||
                ''
              }
              label={app.highest_academic_qualification ? `${app.highest_academic_qualification} Certificate` : 'Academic Certificate'}
            />
          </div>
          {app.attach_proof_of_grade_iii && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '1rem' }}>
              <p style={{ fontWeight: 600, marginBottom: '.5rem', color: 'var(--text-muted)', fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>Proof Of Grade III Certificate</p>
              <DocLink url={app.attach_proof_of_grade_iii} label="Proof of Grade III Certificate" />
            </div>
          )}
          {app.attach_proof_of_grade_ii && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '1rem' }}>
              <p style={{ fontWeight: 600, marginBottom: '.5rem', color: 'var(--text-muted)', fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>Proof Of Grade II Certificate</p>
              <DocLink url={app.attach_proof_of_grade_ii} label="Proof of Grade II Certificate" />
            </div>
          )}
        </div>
      </section>

    </div>
  )
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p style={{ margin: 0, fontSize: '.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--text-muted)' }}>{label}</p>
      <p style={{ margin: '.15rem 0 0', color: 'var(--text)', fontWeight: 500 }}>{value || '—'}</p>
    </div>
  )
}
