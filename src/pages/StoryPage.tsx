import type { RouteComponentProps } from 'react-router'
import { IonAvatar, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonListHeader, IonPage, IonRefresher, IonRefresherContent, IonSpinner, IonToolbar } from '@ionic/react'
import { arrowUp, arrowUpSharp, openOutline, openSharp, readerOutline, readerSharp } from 'ionicons/icons'
import CommentItem from '@/components/CommentItem'
import { useIsWideScreen, useStory } from '@/lib/hooks'
import { formatUrl } from '@/lib/utils'

export default function StoryPage({ match }: RouteComponentProps<{ id: string }>) {
  const { isLoading, data: story, refetch } = useStory(match.params.id)

  const isWideScreen = useIsWideScreen()
  const isExternalLink = story?.url.startsWith('http')

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton text="Frontpage" defaultHref="/" />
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
        <IonRefresher
          slot="fixed"
          onIonRefresh={async (e) => {
            await refetch()
            e.detail.complete()
          }}
        >
          <IonRefresherContent />
        </IonRefresher>

        {isLoading && <IonSpinner className="my-8 w-full" />}

        {story && (
          <div className="md:grid md:grid-cols-2">
            <div className="md:sticky md:top-4">
              <IonList className="mb-2" inset>
                <IonItem
                  href={isExternalLink ? story.url : undefined}
                  target="_blank"
                >
                  <IonAvatar slot="start" aria-hidden="true">
                    <img
                      className="rounded-sm! bg-(--gray-5)"
                      src={`https://www.google.com/s2/favicons?domain=${story.url}&sz=64`}
                    />
                  </IonAvatar>

                  <IonLabel>
                    <h2>{story.title}</h2>
                    <h3 className="flex items-center">
                      {story.points}
                      <IonIcon ios={arrowUp} md={arrowUpSharp} className="shrink-0" />
                      <span className="mx-2">&bull;</span>
                      {story.user}
                      <span className="mx-2">&bull;</span>
                      <span className="shrink-0">{story.time_ago}</span>
                      {isExternalLink && (
                        <>
                          <span className="mx-2">&bull;</span>
                          <span className="truncate">{formatUrl(story.url)}</span>
                        </>
                      )}
                    </h3>
                  </IonLabel>
                </IonItem>
              </IonList>

              <IonList inset>
                <IonItem routerLink={`/story/${story.id}/reader`}>
                  <IonIcon
                    slot="start"
                    aria-hidden="true"
                    color="primary"
                    ios={readerOutline}
                    md={readerSharp}
                  />
                  <IonLabel color="primary">Open reader view</IonLabel>
                </IonItem>
              </IonList>
            </div>

            {story.comments.length > 0 && (
              <div>
                <IonListHeader>
                  <IonLabel>
                    {story.comments_count}
                    {' '}
                    Comments
                  </IonLabel>
                </IonListHeader>
                {story.comments.map(comment => (
                  <IonList key={comment.id} inset={isWideScreen}>
                    <CommentItem comment={comment} />
                  </IonList>
                ))}
              </div>
            )}
          </div>
        )}
      </IonContent>
    </IonPage>
  )
}
