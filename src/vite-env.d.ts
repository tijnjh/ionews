import 'react'

declare module 'react' {
  interface InputHTMLAttributes<T> {
    // safari renders a native switch, which gives haptic feedback on toggle
    switch?: string
  }
}
