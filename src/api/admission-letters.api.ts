import client from './client'

export interface VTCAdmissionLetter {
  name: string
  student: string
  student_name: string
  student_email: string
  admission_number: string
  admission_date: string
  vtc_center: string
  program: string
  application: string
  modified?: string
  creation?: string
}

export const admissionLettersApi = {
  /** Admin: List all admission letters */
  list: (params?: { vtc_center?: string; page?: number }) =>
    client.get<{ data: VTCAdmissionLetter[]; total: number }>('/admin/admission-letters', { params }).then((r) => r.data),

  /** Admin: Get single admission letter */
  get: (name: string) =>
    client.get<VTCAdmissionLetter>(`/admin/admission-letters/${encodeURIComponent(name)}`).then((r) => r.data),

  /** Admin: Create custom/simulate new admission letter */
  create: (data: Partial<VTCAdmissionLetter>) =>
    client.post<VTCAdmissionLetter>('/admin/admission-letters', data).then((r) => r.data),

  /** Admin: Print/Attach letter document to the student account */
  printAndAttach: (name: string) =>
    client.post<{ success: boolean; url: string }>(`/admin/admission-letters/${encodeURIComponent(name)}/print-attach`).then((r) => r.data),
}
