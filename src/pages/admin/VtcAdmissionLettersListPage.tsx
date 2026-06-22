import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Layout } from '../../components/Layout/Layout'
import { admissionLettersApi, type VTCAdmissionLetter } from '../../api/admission-letters.api'
import { vtcApi } from '../../api/vtc.api'
import type { VTC } from '../../types'

const PAGE_SIZE = 20

export function VtcAdmissionLettersListPage() {
  const [letters, setLetters] = useState<VTCAdmissionLetter[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [vtcs, setVtcs] = useState<VTC[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters
  const [filterVtcCenter, setFilterVtcCenter] = useState('')

  const loadLetters = useCallback(() => {
    setLoading(true)
    setError('')
    admissionLettersApi.list({
      page,
      vtc_center: filterVtcCenter || undefined,
    })
      .then((res) => {
        setLetters(res.data)
        setTotal(res.total)
      })
      .catch(() => setError('Failed to load admission letters'))
      .finally(() => setLoading(false))
  }, [page, filterVtcCenter])

  useEffect(() => {
    vtcApi.list().then(setVtcs)
  }, [])

  useEffect(() => {
    loadLetters()
  }, [loadLetters])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, tracking: 'tight', color: 'var(--text)' }}>
            VTC Admission Letters
          </h1>
          <span style={{ color: 'var(--text-muted)', fontSize: '.875rem' }}>{total} total records</span>
        </div>
        <Link to="/staff/admission-letters/new" className="btn btn-primary" style={{ fontWeight: 600 }}>
          + New Admission Letter
        </Link>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <select
          className="form-control"
          style={{ width: 260 }}
          value={filterVtcCenter}
          onChange={(e) => { setFilterVtcCenter(e.target.value); setPage(1) }}
        >
          <option value="">All VTC Centers</option>
          {vtcs.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}
        </select>
        <button className="btn btn-outline" onClick={() => { setFilterVtcCenter(''); setPage(1) }}>
          Reset Filters
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading && <p style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading letters...</p>}
        {error && <div className="alert alert-error" style={{ margin: '1rem' }}>{error}</div>}

        {!loading && !error && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Doc Name</th>
                  <th>Student Name</th>
                  <th>Admission Number</th>
                  <th>VTC Center</th>
                  <th>Program / Course</th>
                  <th>Admission Date</th>
                  <th>Date Created</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {letters.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                      No admission letters created yet. Approve an applicant to automatically create one.
                    </td>
                  </tr>
                )}
                {letters.map((l) => (
                  <tr key={l.name}>
                    <td style={{ fontFamily: 'monospace', fontSize: '.75rem', color: 'var(--text-muted)' }}>
                      {l.name}
                    </td>
                    <td style={{ fontWeight: 600 }}>{l.student_name}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '.8rem', color: '#1e6b3d', fontWeight: 'bold' }}>
                      {l.admission_number}
                    </td>
                    <td>{l.vtc_center}</td>
                    <td>{l.program}</td>
                    <td>{l.admission_date ? new Date(l.admission_date).toLocaleDateString() : '—'}</td>
                    <td style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>
                      {l.creation ? new Date(l.creation).toLocaleDateString() : '—'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link
                        to={`/staff/admission-letters/view/${l.name}`}
                        className="btn btn-outline"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', fontWeight: 600 }}
                      >
                        View & Print
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="pagination" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '.5rem', padding: '1rem', borderTop: '1px solid var(--border)' }}>
            <button
              className="btn btn-outline"
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </button>
            <span style={{ fontSize: '.875rem', color: 'var(--text-muted)' }}>
              Page {page} of {totalPages}
            </span>
            <button
              className="btn btn-outline"
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </Layout>
  )
}
