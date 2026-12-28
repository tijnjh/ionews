import type { RouteComponentProps } from 'react-router'
import type { ExtractionResult } from 'webxtract'
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonPage, IonSpinner, IonToolbar } from '@ionic/react'
import { useQuery } from '@tanstack/react-query'
import { openOutline, openSharp } from 'ionicons/icons'
import { up } from 'up-fetch'
import { useStory } from '@/lib/hooks'
import { formatUrl, preprocessHtml } from '@/lib/utils'

const upfetch = up(fetch)

export default function ReaderPage({ match }: RouteComponentProps<{ id: string }>) {
  const { id } = match.params
  const { isLoading: storyIsLoading, isError: storyIsError, data: story } = useStory(id)

  // text posts have a relative url, their text is in the story itself
  const isExternalLink = story?.url.startsWith('http')

  const { isLoading: readerIsLoading, isError: readerIsError, data: extraction } = useQuery({
    queryKey: ['reader', id, story?.url],
    queryFn: () => upfetch<ExtractionResult>('/api/reader', {
      params: { url: story?.url },
    }),
    enabled: isExternalLink === true,
    retry: false,
  })

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton text="Back" defaultHref={`/story/${id}`} />
          </IonButtons>

          <IonButtons slot="end">
            {story && isExternalLink && (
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

        {(storyIsError || readerIsError || (extraction && !extraction.bodyText)) && (
          <p className="p-4 text-center">Could not load the reader view</p>
        )}

        {story && !isExternalLink && (
          <div className="prose p-4 prose-neutral dark:prose-invert mx-auto">
            <h1>{story.title}</h1>
            <p>{story.user}</p>
            <div dangerouslySetInnerHTML={{ __html: preprocessHtml(story.content ?? '') }} />
          </div>
        )}

        {extraction?.bodyText && (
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
