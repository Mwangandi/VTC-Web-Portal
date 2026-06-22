import { useState, useEffect } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { authApi } from '../../api/auth.api'
import { StudentLayout } from '../../components/Layout/StudentLayout'
import { Download, FileText, CheckCircle2, Loader2, Printer, Sparkles } from 'lucide-react'
import './StudentDashboardPage.css'
import './StudentAdmissionLetterPage.css'

export function StudentAdmissionLetterPage() {
  const { user } = useAuth()
  const [freshUser, setFreshUser] = useState<any>(user)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'uploaded' | 'system'>('system')

  useEffect(() => {
    setLoading(true)
    authApi.me()
      .then((u) => {
        setFreshUser(u)
        // If they have an uploaded file attachment, default to showing that
        if (u?.admission_letter) {
          setActiveTab('uploaded')
        }
      })
      .catch((err) => {
        console.error('Failed to fetch dynamic student profile:', err)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  // Grab the official letter attachment from the student record
  const originalLetterUrl = freshUser?.admission_letter || ''
  
  // Clean up absolute URLs to extract the raw resource path
  let processedLetterUrl = originalLetterUrl
  if (originalLetterUrl && (originalLetterUrl.startsWith('http://') || originalLetterUrl.startsWith('https://'))) {
    try {
      const urlObj = new URL(originalLetterUrl)
      processedLetterUrl = urlObj.pathname
    } catch (e) {
      const match = originalLetterUrl.match(/^https?:\/\/[^/]+(\/.*)$/)
      if (match) {
        processedLetterUrl = match[1]
      }
    }
  }

  // Format the file url properly for absolute routing through the Express/Nest API gateway
  const downloadUrl = processedLetterUrl
    ? processedLetterUrl.startsWith('/api')
      ? processedLetterUrl
      : `/api${processedLetterUrl}`
    : ''

  // Friendly name for file representation
  const fileName = originalLetterUrl 
    ? originalLetterUrl.split('/').pop() || 'Admission_Letter.pdf'
    : 'Admission_Letter.pdf'

  const fileDate = freshUser?.created_at 
    ? new Date(freshUser.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) 
    : new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  const handlePrint = () => {
    window.print()
  }

  return (
    <StudentLayout>
      <div className="student-dashboard" id="admission-letter-container">
        
        {/* Page title exactly like dashboard sections */}
        <div className="student-dashboard__section no-print">
          <div className="student-dashboard__section-header">
            <div>
              <h1 className="student-dashboard__section-title" style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>
                Admission Letter
              </h1>
              <p className="student-dashboard__subtitle" style={{ color: 'var(--text-muted, #6c757d)' }}>
                Fetch, print, and save your official admission document compiled by the Vocational Training Department.
              </p>
            </div>
            
            <div className="admletter-page__actions">
              {activeTab === 'uploaded' && originalLetterUrl ? (
                <a
                  id="btn-download-top"
                  href={downloadUrl}
                  download={fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="admbtn admbtn--primary"
                  style={{ background: 'var(--primary)', color: '#fff', borderRadius: '8px', padding: '0.6rem 1.2rem', fontWeight: 600, fontSize: '0.9rem' }}
                >
                  <Download className="w-4 h-4 mr-1.5 inline" />
                  Download PDF
                </a>
              ) : (
                <button
                  id="btn-print-letter"
                  onClick={handlePrint}
                  className="admbtn admbtn--primary"
                  style={{ background: 'var(--primary, #1e6b3d)', color: '#fff', borderRadius: '8px', padding: '0.6rem 1.2rem', fontWeight: 600, fontSize: '0.9rem' }}
                >
                  <Printer className="w-4 h-4 mr-1.5 inline" />
                  Print Official Letter
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Loading Overlay / Sync State when fetching the very first time */}
        {loading && !freshUser ? (
          <div className="student-dashboard__profile-card flex flex-col items-center justify-center py-20 text-center no-print">
            <Loader2 className="w-10 h-10 text-slate-400 animate-spin mb-4" />
            <h3 className="text-base font-semibold text-slate-700">Synchronizing admissions registry...</h3>
            <p className="text-xs text-slate-500 mt-1">Retrieving verified file attachments from remote database.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Status Alert Badge */}
            <div className="admletter-alert admletter-alert--success no-print" id="success-banner" style={{ background: '#e6f4ea', color: '#137333', border: '1px solid #ceead6' }}>
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-medium">
                  <strong>Admission Confirmed!</strong> Your official signed, stamped admission letter is active.
                </span>
                {loading && (
                  <span className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium whitespace-nowrap">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Updating...
                  </span>
                )}
              </div>
            </div>

            {/* Selector Toggle Bar when they have an uploaded letter from Registry */}
            {originalLetterUrl && (
              <div className="admletter-toggle-bar no-print">
                <button
                  onClick={() => setActiveTab('uploaded')}
                  className={`admletter-toggle-tab${activeTab === 'uploaded' ? ' active' : ''}`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Official Stamp Scan (PDF Attachment)</span>
                </button>
                <button
                  onClick={() => setActiveTab('system')}
                  className={`admletter-toggle-tab${activeTab === 'system' ? ' active' : ''}`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Auto-Generated Official Letter</span>
                </button>
              </div>
            )}

            {!originalLetterUrl && (
              <div className="admletter-alert admletter-alert--warning no-print" style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', marginBottom: '0.5rem' }}>
                <Sparkles className="w-5 h-5 shrink-0 text-amber-600 animate-pulse" />
                <span className="text-sm font-medium">
                  <strong>Registry Info:</strong> The administrator has not manual-uploaded a file attachment yet. However, your official <strong>secure, certified system-generated letter</strong> has been successfully auto-created and authorized below!
                </span>
              </div>
            )}

            {activeTab === 'uploaded' && originalLetterUrl ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }} className="no-print">
                {/* Document details card */}
                <div className="student-dashboard__section">
                  <h2 className="student-dashboard__section-title">Document Metadata</h2>
                  <div className="student-dashboard__profile-card">
                    <dl className="student-dashboard__dl">
                      <div>
                        <dt>Student Name</dt>
                        <dd>{freshUser?.full_name || '—'}</dd>
                      </div>
                      <div>
                        <dt>Admission Number</dt>
                        <dd style={{ width: 'fit-content' }}>
                          <span className="student-dashboard__adm">{freshUser?.admission_number || '—'}</span>
                        </dd>
                      </div>
                      <div>
                        <dt>VTC Centre</dt>
                        <dd>{freshUser?.vtc_center || 'Not Assigned'}</dd>
                      </div>
                      <div>
                        <dt>Course Allocated</dt>
                        <dd>{freshUser?.vtc_course || 'Not Assigned'}</dd>
                      </div>
                      <div>
                        <dt>Academic Stage</dt>
                        <dd>{freshUser?.academic_stage || 'Y1T1'}</dd>
                      </div>
                      <div>
                        <dt>Attached File</dt>
                        <dd className="flex items-center gap-1.5 color-slate-500 mt-0.5" style={{ color: 'var(--text-muted, #6c757d)' }}>
                          <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="text-sm truncate max-w-[200px]" style={{ fontFamily: 'monospace' }}>{fileName}</span>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Document Preview Card */}
                <div className="student-dashboard__section">
                  <h2 className="student-dashboard__section-title">Document Preview</h2>
                  <div className="student-dashboard__profile-card">
                    <p className="student-dashboard__subtitle" style={{ fontSize: '0.88rem', color: 'var(--text-muted, #6c757d)', marginBottom: '1.25rem' }}>
                      If the inline PDF preview below does not load, click "Download PDF" above to view or print your official letter directly.
                    </p>
                    <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                      <iframe 
                        src={downloadUrl} 
                        title="Official Admission Letter Preview" 
                        style={{ width: '100%', height: '700px', border: 'none', background: '#f8fafc' }}
                        id="pdf-preview-iframe"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Beautiful Auto-Generated Official Paper Representation */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                
                {/* Quick Info note above paper details */}
                <span className="text-slate-500 text-xs font-semibold no-print" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Printer className="w-3.5 h-3.5" />
                  Pre-formatted for standard letterhead. Click "Print Official Letter" above to output perfect A4 hardcopy files with active seals.
                </span>

                <div className="official-letter-paper" id="printable-official-letter">
                  <div className="official-letter__header">
                    <img src="/logo.png" className="official-letter__logo" alt="County Logo" referrerPolicy="no-referrer" />
                    <h1 className="official-letter__gov-title">County Government of Taita Taveta</h1>
                    <h2 className="official-letter__dept-title">Department of Education, Libraries & Vocational Training Centres</h2>
                    <p className="official-letter__meta-title">
                      Mwatate Headquarters, P.O. Box 1066 - 80300, Wundanyi, Kenya<br />
                      Email: education@taitataveta.go.ke | Website: www.taitataveta.go.ke
                    </p>
                  </div>

                  <div className="official-letter__double-line"></div>

                  <div className="official-letter__ref-date">
                    <span>REF: TTC/EDU/VTC/ADM/{freshUser?.admission_number || 'REG/PENDING'}</span>
                    <span>Date: {fileDate}</span>
                  </div>

                  <div className="official-letter__recipient">
                    <dt>Applicant Details:</dt>
                    <dd>{freshUser?.full_name?.toUpperCase() || 'STUDENT NAME'}</dd>
                    <span style={{ display: 'block', fontSize: '0.95rem', color: '#374151', marginTop: '0.1rem' }}>
                      Admission No: <strong>{freshUser?.admission_number || 'Pending Assignment'}</strong><br />
                      Email: {freshUser?.email || 'N/A'}<br />
                      Phone: {freshUser?.phone_number || 'N/A'}
                    </span>
                  </div>

                  <h3 className="official-letter__sub">
                    RE: OFFER OF ADMISSION TO {freshUser?.vtc_center?.toUpperCase() || 'ALLOCATED VOCATIONAL TRAINING CENTER'}
                  </h3>

                  <div className="official-letter__body">
                    <p>
                      Following your application for admission to our Vocational Training Centres, I am pleased to inform you that you have been offered a place at <strong>{freshUser?.vtc_center || 'the allocated Vocational Training Center'}</strong> to pursue a course of study in <strong>{freshUser?.vtc_course || 'your selected specialty course'}</strong>.
                    </p>
                    <p>
                      This offer is subject to verification of your academic documents, KCPE/KCSE or prior trade logs, and compliance with the admission criteria of the department. Your course of study is structured starting from the <strong>{freshUser?.academic_stage || 'Y1T1'}</strong> academic stage.
                    </p>
                    <p>
                      When reporting, you are required to bring along the following mandatory items for registration:
                    </p>
                    <ul className="official-letter__requirements">
                      <li>Original and photocopies of your National ID card or Birth Certificate.</li>
                      <li>Original and photocopies of KCPE/KCSE or Grade level certification documents.</li>
                      <li>Two recent passport-sized color photographs.</li>
                      <li>Required trade kit: Appropriate protective overalls and safety boots as per your course guild requirements.</li>
                      <li>Writing materials (Exercise books, pens, geometrical set, and standard scientific calculator).</li>
                    </ul>
                    <p>
                      Please note that you will be expected to adhere strictly to the student code of conduct, center regulations, and term-by-term fee structures approved by the County Vocational Training Committee.
                    </p>
                    <p>
                      We take this opportunity to congratulate you on your admission and wish you a successful skills-training experience in our institution.
                    </p>
                  </div>

                  <div className="official-letter__signatures">
                    <div className="official-letter__sign-block">
                      <div className="official-letter__seal-wrap">
                        <div className="official-letter__stamp-seal">
                          <span className="official-letter__stamp-text-arc" style={{ fontSize: '6px' }}>TAITA TAVETA COUNTY</span>
                          <span className="official-letter__stamp-center" style={{ fontSize: '9px' }}>APPROVED REGISTRY</span>
                          <span className="official-letter__stamp-date" style={{ fontSize: '7px' }}>{new Date().toLocaleDateString('en-GB')}</span>
                        </div>
                      </div>
                      <div className="official-letter__sign-line" style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontFamily: 'cursive', color: '#137333', transform: 'rotate(-4deg)', display: 'block', height: '14px' }}>Director Sec. Stamps</span>
                        <span>COUNTY REGISTRAR VTC</span>
                      </div>
                      <div className="official-letter__sign-title">Department of Education, Libraries & VTCs</div>
                    </div>

                    <div className="official-letter__sign-block" style={{ textAlign: 'right' }}>
                      <div style={{ height: '40px' }}></div>
                      <div className="official-letter__sign-line">CHIEF OFFICER OF EDUCATION</div>
                      <div className="official-letter__sign-title font-sans">Vocational Training Committee, Taita Taveta</div>
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}
      </div>
    </StudentLayout>
  )
}


