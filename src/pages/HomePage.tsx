import type { Story } from '@/lib/types'
import { IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonInfiniteScroll, IonInfiniteScrollContent, IonList, IonPage, IonRefresher, IonRefresherContent, IonSpinner, IonTitle, IonToolbar } from '@ionic/react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { logoGithub } from 'ionicons/icons'
import StoryListing from '@/components/StoryListing'
import { api } from '@/lib/api'
import { useIsWideScreen } from '@/lib/hooks'

export default function HomePage() {
  const { isPending, data, refetch, fetchNextPage } = useInfiniteQuery({
    queryKey: ['stories'],
    queryFn: ({ pageParam }) => api<Story[]>('/news', {
      params: { page: pageParam },
    }),
    initialPageParam: 1,
    getNextPageParam: (_, allPages) => allPages.length + 1,
  })

  const isWideScreen = useIsWideScreen()
  const color = isWideScreen ? 'light' : undefined

  return (
    <IonPage>
      <IonHeader translucent>
        <IonToolbar>
          <IonButtons slot="end">
            <IonButton href="https://tijn.dev/ionews" target="_blank">
              <IonIcon icon={logoGithub} />
            </IonButton>
          </IonButtons>
          <IonTitle>Frontpage</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen color={color}>
        <IonRefresher
          slot="fixed"
          onIonRefresh={async (e) => {
            await refetch()
            e.detail.complete()
          }}
        >
          <IonRefresherContent />
        </IonRefresher>

        <IonHeader collapse="condense">
          <IonToolbar color={color}>
            <IonTitle size="large">Frontpage</IonTitle>
          </IonToolbar>
        </IonHeader>

        {isPending && <IonSpinner className="my-8 w-full" />}

        <IonList inset={isWideScreen}>
          {data?.pages.map(stories => stories.map(story => (
            <StoryListing key={story.id} story={story} />
          )))}
        </IonList>

        <IonInfiniteScroll
          threshold="100px"
          onIonInfinite={(e) => {
            fetchNextPage().finally(() => {
              e.target.complete()
            })
          }}
        >
          <IonInfiniteScrollContent />
        </IonInfiniteScroll>
      </IonContent>
    </IonPage>
  )
}
