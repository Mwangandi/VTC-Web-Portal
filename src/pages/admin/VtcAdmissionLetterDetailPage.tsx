import { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Layout } from '../../components/Layout/Layout'
import { admissionLettersApi, type VTCAdmissionLetter } from '../../api/admission-letters.api'

export function VtcAdmissionLetterDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [letter, setLetter] = useState<VTCAdmissionLetter | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<'form' | 'print'>('form')

  // Print sidebar states
  const [printFormat, setPrintFormat] = useState('Admission Letter')
  const [language, setLanguage] = useState('en')
  const [letterHead, setLetterHead] = useState('Standard Letter Head')

  // Action states
  const [printing, setPrinting] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState('')

  // Form edit states
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editAdmNumber, setEditAdmNumber] = useState('')
  const [editDate, setEditDate] = useState('')
  const [editVtc, setEditVtc] = useState('')
  const [editProgram, setEditProgram] = useState('')
  const [editAppRef, setEditAppRef] = useState('')

  const fetchLetter = useCallback(async () => {
    if (!id || id === 'new') return
    setLoading(true)
    setError('')
    try {
      const data = await admissionLettersApi.get(id)
      setLetter(data)
      setEditName(data.student_name ?? '')
      setEditEmail(data.student_email ?? '')
      setEditAdmNumber(data.admission_number ?? '')
      setEditDate(data.admission_date ?? '')
      setEditVtc(data.vtc_center ?? '')
      setEditProgram(data.program ?? '')
      setEditAppRef(data.application ?? '')
    } catch (err) {
      setError('Failed to fetch the requested VTC Admission Letter')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    if (id && id !== 'new') {
      fetchLetter()
    } else {
      setLoading(false)
      // Defaults for a new/custom letter creator
      setEditDate(new Date().toISOString().split('T')[0])
    }
  }, [id, fetchLetter])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload: Partial<VTCAdmissionLetter> = {
        student_name: editName,
        student_email: editEmail,
        admission_number: editAdmNumber,
        admission_date: editDate,
        vtc_center: editVtc,
        program: editProgram,
        application: editAppRef || 'Manual',
      }
      const created = await admissionLettersApi.create(payload)
      navigate(`/staff/admission-letters/view/${created.name}`)
    } catch (err) {
      setError('Failed to save VTC Admission Letter record')
      setLoading(false)
    }
  }

  const handlePrintCommand = async () => {
    if (!id || id === 'new' || !letter) return
    setPrinting(true)
    setSaveSuccess('')
    try {
      // 1. Trigger backend attachment script!
      const res = await admissionLettersApi.printAndAttach(letter.name)
      if (res.success) {
        setSaveSuccess('Printed & Successfully attached standard letter to Student Account!')
        setTimeout(() => setSaveSuccess(''), 6000)
      }
      // 2. Open standard web print format
      window.print()
    } catch (err) {
      console.error(err)
      // Still trigger local browser print as fallback
      window.print()
    } finally {
      setPrinting(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <p style={{ color: 'var(--text-muted)' }}>Loading admitting letters details...</p>
      </Layout>
    )
  }

  const isNew = id === 'new'

  return (
    <Layout>
      {/* ── Heading block (hidden inside browser print outputs) ── */}
      <div className="no-print" style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
        <Link
          to="/staff/admission-letters"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '.4rem',
            color: 'var(--text-muted)',
            textDecoration: 'none',
            fontSize: '.875rem'
          }}
        >
          ← Back to Admission Letters List
        </Link>

        {saveSuccess && (
          <div className="alert" style={{ background: '#e6f4ea', border: '1px solid #1e6b3d', color: '#13522f', borderRadius: '12px', padding: '1rem', fontWeight: 600 }}>
            ✨ {saveSuccess}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 'bold' }}>
              Engage &gt; VTC Admission Letter &gt; {isNew ? 'New Draft' : editName}
            </span>
            <h1 style={{ margin: '0.2rem 0 0 0', fontSize: '1.8rem', fontWeight: 700, color: 'var(--text)' }}>
              {isNew ? 'Create VTC Admission Letter' : editName}
            </h1>
          </div>

          {!isNew && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setActiveTab('form')}
                className={`btn ${activeTab === 'form' ? 'btn-primary' : 'btn-outline'}`}
                style={{ fontSize: '0.8rem', fontWeight: 600 }}
              >
                Form Editor
              </button>
              <button
                onClick={() => setActiveTab('print')}
                className={`btn ${activeTab === 'print' ? 'btn-primary' : 'btn-outline'}`}
                style={{ fontSize: '0.8rem', fontWeight: 600 }}
              >
                Print Preview View
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {/* ── CASE 1: NEW RECORD FORM DRAFT ── */}
      {isNew ? (
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Student Information section</h2>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 600 }}>Student Full Name</label>
                <input
                  required
                  type="text"
                  className="form-control"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 600 }}>Student Email Address</label>
                <input
                  required
                  type="email"
                  className="form-control"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 600 }}>Admission number</label>
                <input
                  required
                  placeholder="e.g. RVTC/G1/T-CAJ/2026/001"
                  type="text"
                  className="form-control"
                  value={editAdmNumber}
                  onChange={(e) => setEditAdmNumber(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 600 }}>Admission Date</label>
                <input
                  required
                  type="date"
                  className="form-control"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 600 }}>VTC Center</label>
                <input
                  required
                  placeholder="e.g. Ronge Vocational Training Center"
                  type="text"
                  className="form-control"
                  value={editVtc}
                  onChange={(e) => setEditVtc(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 600 }}>Program / Course Name</label>
                <input
                  required
                  placeholder="e.g. Carpentry and Joinery"
                  type="text"
                  className="form-control"
                  value={editProgram}
                  onChange={(e) => setEditProgram(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontWeight: 600 }}>Application Form Reference</label>
              <input
                placeholder="e.g. VTC-APP-2026-0001"
                type="text"
                className="form-control"
                value={editAppRef}
                onChange={(e) => setEditAppRef(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'end', gap: '0.5rem', marginTop: '1rem' }}>
              <Link to="/staff/admission-letters" className="btn btn-outline">Cancel</Link>
              <button type="submit" className="btn btn-primary" style={{ fontWeight: 700 }}>
                Save Admission Letter Record
              </button>
            </div>
          </form>
        </div>
      ) : activeTab === 'form' ? (
        /* ── CASE 2: TAB 'FORM VIEW' (Screenshot #1) ── */
        <div className="card" style={{ maxWidth: '900px', margin: '0 auto', padding: '2.5rem' }}>
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 700, color: 'var(--text)' }}>Student Information section</h2>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Core database fields for admission letter generation
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 300px) 1fr', gap: '2rem' }}>
            {/* Sidebar metadata */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', paddingRight: '1.5rem', borderRight: '1px solid var(--border)' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'monospace' }}>
                  Assigned To
                </label>
                <p style={{ margin: '0.2rem 0', fontSize: '0.85rem', fontWeight: 600 }}>No body assigned</p>
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'monospace' }}>
                  Attachments
                </label>
                <p style={{ margin: '0.2rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>0 attachments available</p>
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'monospace' }}>
                  Created At
                </label>
                <p style={{ margin: '0.2rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {letter?.creation ? new Date(letter.creation).toLocaleString('en-KE') : '—'}
                </p>
              </div>
            </div>

            {/* Inputs list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
              <div className="form-group">
                <label style={{ fontWeight: 'bold', fontSize: '0.825rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Student Name
                </label>
                <input readOnly disabled type="text" className="form-control" style={{ background: '#f8fafc', color: '#64748b' }} value={editName} />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 'bold', fontSize: '0.825rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Student Email
                </label>
                <input readOnly disabled type="text" className="form-control" style={{ background: '#f8fafc', color: '#64748b' }} value={editEmail} />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 'bold', fontSize: '0.825rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Admission number
                </label>
                <input readOnly disabled type="text" className="form-control" style={{ background: '#f8fafc', fontWeight: 'bold', fontFamily: 'monospace', color: '#1e6b3d' }} value={editAdmNumber} />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 'bold', fontSize: '0.825rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Admission Date
                </label>
                <input readOnly disabled type="text" className="form-control" style={{ background: '#f8fafc', color: '#64748b' }} value={editDate} />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 'bold', fontSize: '0.825rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  VTC Center
                </label>
                <input readOnly disabled type="text" className="form-control" style={{ background: '#f8fafc', color: '#64748b' }} value={editVtc} />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 'bold', fontSize: '0.825rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Program
                </label>
                <input readOnly disabled type="text" className="form-control" style={{ background: '#f8fafc', color: '#64748b' }} value={editProgram} />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label style={{ fontWeight: 'bold', fontSize: '0.825rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                  Application Form Link
                </label>
                {editAppRef && editAppRef !== 'Manual' ? (
                  <Link to={`/staff/applications/view/${editAppRef}`} style={{ color: '#1e6b3d', fontWeight: 'bold', fontSize: '0.9rem', textDecoration: 'underline' }}>
                    {editAppRef}
                  </Link>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>—</span>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ── CASE 3: TAB 'PRINT PREVIEW' (Screenshot #2) ── */
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 280px) 1fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* Left printing configs sidebar panel */}
          <div className="card no-print" style={{ padding: '1.2rem', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'monospace', display: 'block', marginBottom: '0.4rem' }}>
                Print Format
              </label>
              <select className="form-control font-semibold" style={{ fontSize: '0.8rem' }} value={printFormat} onChange={(e) => setPrintFormat(e.target.value)}>
                <option value="Admission Letter">Admission Letter</option>
                <option value="Custom Minimal Print">Custom Minimal Print</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'monospace', display: 'block', marginBottom: '0.4rem' }}>
                Language
              </label>
              <select className="form-control" style={{ fontSize: '0.8rem' }} value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="en">en (English)</option>
                <option value="sw">sw (Kiswahili)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'monospace', display: 'block', marginBottom: '0.4rem' }}>
                Letter Head
              </label>
              <select className="form-control" style={{ fontSize: '0.8rem' }} value={letterHead} onChange={(e) => setLetterHead(e.target.value)}>
                <option value="Standard Letter Head">Standard Letter Head</option>
                <option value="None">None (Draft Header)</option>
              </select>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button
                disabled={printing}
                onClick={handlePrintCommand}
                style={{
                  width: '100%',
                  background: '#1e6b3d',
                  color: '#ffffff',
                  fontWeight: 'bold',
                  fontSize: '0.85rem',
                  padding: '0.6rem',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                {printing ? 'Processing Print...' : 'Print / Attach'}
              </button>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.3 }}>
                Pressing Print executes official digital stamp generation and attaches document to the Student's portal account.
              </span>
            </div>
          </div>

          {/* Right letter preview box */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Real action buttons bar above print sheet (hidden in print outputs) */}
            <div className="card no-print" style={{ padding: '0.8rem 1.2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                Try the new Print Designer  |  Full Page  |  PDF  |  Refresh
              </span>
              <button
                disabled={printing}
                onClick={handlePrintCommand}
                className="btn btn-primary"
                style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '.4rem', fontWeight: 750 }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                {printing ? 'Generating...' : 'Print'}
              </button>
            </div>

            {/* Bounded Letterhead layout */}
            <div className="print-letterhead-canvas" style={{ background: '#ffffff', color: '#000000', padding: '3rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', fontFamily: 'serif' }}>
              {/* Header block with badges and text */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #1e6b3d', paddingBottom: '1.2rem', marginBottom: '1.8rem', position: 'relative' }}>
                {/* Logo Left */}
                <div style={{ width: '70px', height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed #cbd5e1', background: '#f8fafc', borderRadius: '50%', color: '#64748b', fontSize: '10px', fontWeight: 'bold' }}>
                  Coat of Arms
                </div>

                <div style={{ textAlign: 'center', flex: 1, padding: '0 1rem' }}>
                  <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 900, letterSpacing: '0.5px', color: '#000000', fontFamily: 'sans-serif' }}>
                    TAITA TAVETA COUNTY GOVERNMENT
                  </h2>
                  <h3 style={{ margin: '0.15rem 0', fontSize: '1rem', fontWeight: 700, color: '#13522f', fontFamily: 'sans-serif' }}>
                    DEPARTMENT OF EDUCATION, LIBRARIES & VTCS
                  </h3>
                  <h4 style={{ margin: '0.3rem 0 0 0', fontSize: '1.1rem', fontWeight: 800, color: '#d32f2f', letterSpacing: '0.2px', textTransform: 'uppercase', fontFamily: 'sans-serif' }}>
                    {editVtc || 'BUNGULE VOCATIONAL TRAINING CENTER'}
                  </h4>
                  <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.75rem', color: '#475569', lineHeight: 1.3, fontFamily: 'monospace' }}>
                    "None"<br />
                    None<br />
                    Tel: None<br />
                    EMAIL:- None
                  </p>
                </div>

                {/* Logo Right */}
                <div style={{ width: '70px', height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed #cbd5e1', background: '#f8fafc', borderRadius: '50%', color: '#64748b', fontSize: '10px', fontWeight: 'bold' }}>
                  Logo
                </div>
              </div>

              {/* Title heading */}
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ textTransform: 'uppercase', fontWeight: 'bold', fontSize: '1.05rem', borderBottom: '1px solid #000000', paddingBottom: '0.2rem', display: 'inline-block', letterSpacing: '0.5px', fontFamily: 'sans-serif' }}>
                  ADMISSION LETTER.- {new Date(editDate).getFullYear() || 2026}
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginTop: '1rem', fontSize: '0.85rem', lineHeight: '1.5' }}>
                  <p style={{ margin: 0 }}>
                    <strong>Name:</strong> <span style={{ textDecoration: 'underline' }}>{editName}</span>
                  </p>
                  <p style={{ margin: 0 }}>
                    <strong>Admission No:</strong> <span style={{ textDecoration: 'underline', fontFamily: 'monospace', fontWeight: 'bold' }}>{editAdmNumber}</span>
                  </p>
                  <p style={{ margin: 0 }}>
                    <strong>Date:</strong> {editDate ? new Date(editDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
                  </p>
                </div>
              </div>

              {/* Main message letter text */}
              <div style={{ fontSize: '0.9rem', lineHeight: '1.6', spaceBelow: '1.5rem', fontFamily: 'serif', color: '#000000' }}>
                <p style={{ marginBottom: '1.2rem' }}>
                  I am pleased to inform you that <strong>{editName}</strong> has been offered a place at <strong>{editVtc || 'Bungule Vocational Training Center'}</strong> to learn <strong>{editProgram}</strong>. Admission for new students/trainees is in progress. You are required to report on or before the enrollment date indicated below with all the requisite requirements upon reporting.
                </p>

                {/* Table details list */}
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1.5rem', marginBottom: '2rem', fontSize: '0.85rem' }}>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.6rem 0', fontWeight: 'bold', width: '220px' }}>Admission Number</td>
                      <td style={{ padding: '0.6rem 0' }}>: {editAdmNumber}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.6rem 0', fontWeight: 'bold' }}>Full Name</td>
                      <td style={{ padding: '0.6rem 0' }}>: {editName}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.6rem 0', fontWeight: 'bold' }}>Program</td>
                      <td style={{ padding: '0.6rem 0' }}>: {editProgram}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.6rem 0', fontWeight: 'bold' }}>Intake</td>
                      <td style={{ padding: '0.6rem 0' }}>: January</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.6rem 0', fontWeight: 'bold' }}>VTC Centre</td>
                      <td style={{ padding: '0.6rem 0' }}>: {editVtc || 'Bungule Vocational Training Center'}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.6rem 0', fontWeight: 'bold' }}>Enrollment Date</td>
                      <td style={{ padding: '0.6rem 0' }}>: {editDate ? new Date(editDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.6rem 0', fontWeight: 'bold' }}>Application Reference</td>
                      <td style={{ padding: '0.6rem 0' }}>: {editAppRef || 'None'}</td>
                    </tr>
                  </tbody>
                </table>

                <p style={{ marginBottom: '2.5rem' }}>Yours sincerely,</p>

                {/* Director / Manager signs off */}
                <div style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                  <p style={{ borderBottom: '1px solid #d1d5db', width: '220px', margin: '0 0 0.4rem 0' }}></p>
                  <strong>nil</strong><br />
                  <span>VTC Manager — {editVtc || 'Bungule Vocational Training Center'}</span><br />
                  <span>Tel: nil</span><br />
                  <span>Email: None</span>
                </div>
              </div>

              {/* Footer print note */}
              <p className="no-print" style={{ marginTop: '2.5rem', fontSize: '10px', color: '#94a3b8', textAlign: 'center', fontStyle: 'italic', fontFamily: 'sans-serif' }}>
                This may get printed on multiple pages
              </p>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
