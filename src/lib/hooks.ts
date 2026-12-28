import type { Story } from './types'
import { useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { api } from './api'

const wideScreen = window.matchMedia('(width >= 48rem)')

function subscribeToWideScreen(onChange: () => void) {
  wideScreen.addEventListener('change', onChange)
  return () => wideScreen.removeEventListener('change', onChange)
}

export function useIsWideScreen() {
  return useSyncExternalStore(subscribeToWideScreen, () => wideScreen.matches)
}

export function useStory(id: string) {
  return useQuery({
    queryKey: ['story', id],
    queryFn: () => api<Story>(`/item/${id}`),
  })
}
