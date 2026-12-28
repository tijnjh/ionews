import type { Story } from '@/lib/types'
import { IonAvatar, IonIcon, IonItem, IonItemOption, IonItemOptions, IonItemSliding, IonLabel, IonNote } from '@ionic/react'
import { arrowUp, arrowUpSharp, readerOutline, readerSharp } from 'ionicons/icons'
import { formatUrl } from '@/lib/utils'

export default function StoryListing({ story }: { story: Story }) {
  return (
    <IonItemSliding>
      <IonItem
        routerLink={`/story/${story.id}`}
        draggable={false}
        detail
        className="select-none"
      >
        <IonAvatar slot="start" aria-hidden>
          <img
            className="rounded-sm! bg-(--gray-5)"
            src={`https://www.google.com/s2/favicons?domain=${story.url}&sz=64`}
          />
        </IonAvatar>
        <IonLabel>
          <h2>{story.title}</h2>
          <h3 className="flex items-center">
            {story.points}
            <IonIcon ios={arrowUp} md={arrowUpSharp} />
            <span className="mx-2">&bull;</span>
            <span className="shrink-0">{story.time_ago}</span>
            {story.url.startsWith('http') && (
              <>
                <span className="mx-2">&bull;</span>
                <span className="truncate">{formatUrl(story.url)}</span>
              </>
            )}
          </h3>
        </IonLabel>
        <IonNote>{story.comments_count}</IonNote>
      </IonItem>

      <IonItemOptions>
        <IonItemOption routerLink={`/story/${story.id}/reader`}>
          <IonIcon slot="icon-only" ios={readerOutline} md={readerSharp} />
        </IonItemOption>
      </IonItemOptions>
    </IonItemSliding>
  )
}
