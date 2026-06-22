export function getStagesForStudent(admissionNumber?: string | null): { stages: string[]; labels: Record<string, string> } {
  const defaultStages = ['Y1T1', 'Y1T2'] // Fallback/default for Grade III
  const defaultLabels: Record<string, string> = {
    Y1T1: 'Year 1 – Term 1',
    Y1T2: 'Year 1 – Term 2',
    Y1T3: 'Year 1 – Term 3',
  }

  if (!admissionNumber) {
    return { stages: defaultStages, labels: defaultLabels }
  }

  const str = admissionNumber.toUpperCase()

  // Grade I level (requires 3 terms)
  if (
    str.includes('/G1/') ||
    str.endsWith('/G1') ||
    str.includes('GRADE I') ||
    str.includes('GRADE_I') ||
    str.split('/').includes('G1')
  ) {
    return {
      stages: ['Y1T1', 'Y1T2', 'Y1T3'],
      labels: {
        Y1T1: 'Year 1 – Term 1',
        Y1T2: 'Year 1 – Term 2',
        Y1T3: 'Year 1 – Term 3',
      },
    }
  }

  // Grade II level (requires 2 terms)
  if (
    str.includes('/G2/') ||
    str.endsWith('/G2') ||
    str.includes('GRADE II') ||
    str.includes('GRADE_II') ||
    str.split('/').includes('G2')
  ) {
    return {
      stages: ['Y1T1', 'Y1T2'],
      labels: {
        Y1T1: 'Year 1 – Term 1',
        Y1T2: 'Year 1 – Term 2',
      },
    }
  }

  // Grade III level (requires 2 terms)
  if (
    str.includes('/G3/') ||
    str.endsWith('/G3') ||
    str.includes('GRADE III') ||
    str.includes('GRADE_III') ||
    str.split('/').includes('G3')
  ) {
    return {
      stages: ['Y1T1', 'Y1T2'],
      labels: {
        Y1T1: 'Year 1 – Term 1',
        Y1T2: 'Year 1 – Term 2',
      },
    }
  }

  return { stages: defaultStages, labels: defaultLabels }
}
