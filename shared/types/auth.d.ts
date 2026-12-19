declare module '#auth-utils' {
  interface User {
    id: string
    name: string
    email: string
    role: 'STUDENT' | 'MENTOR'
    /** False until the student finishes the intro; the mentor never sees it on sign-in. */
    onboarded?: boolean
  }
}

export {}
