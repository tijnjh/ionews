import type { RouteComponentProps } from 'react-router'
import type { ExtractionResult } from 'webxtract'
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonPage, IonSpinner, IonToolbar } from '@ionic/react'
import { useQuery } from '@tanstack/react-query'
import { openOutline, openSharp } from 'ionicons/icons'
import { up } from 'up-fetch'
import { useStory } from '@/lib/hooks'
import { formatUrl } from '@/lib/utils'

const upfetch = up(fetch)

export default function ReaderPage({ match }: RouteComponentProps<{ id: string }>) {
  const { id } = match.params
  const { isLoading: storyIsLoading, data: story } = useStory(id)

  const { isLoading: readerIsLoading, data: extraction } = useQuery({
    queryKey: ['reader', id, story?.url],
    queryFn: () => upfetch<ExtractionResult>('/api/reader', {
      params: { url: story?.url },
    }),
    enabled: !!story?.url,
  })

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton text="Back" defaultHref={`/story/${id}`} />
          </IonButtons>

          <IonButtons slot="end">
            {story?.url.startsWith('http') && (
              <IonButton href={story.url} target="_blank">
                {formatUrl(story.url)}
                <IonIcon slot="end" ios={openOutline} md={openSharp} />
              </IonButton>
            )}
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent color="light">
        {(storyIsLoading || readerIsLoading) && <IonSpinner className="my-8 w-full" />}

        {extraction && (
          <div className="prose p-4 prose-neutral dark:prose-invert mx-auto">
            <h1>{extraction.title}</h1>
            <time>{extraction.publishedAt}</time>
            <p>{extraction.authors.join(', ')}</p>
            <p>{extraction.bodyText}</p>
          </div>
        )}
      </IonContent>
    </IonPage>
  )
}
