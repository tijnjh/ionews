import type { Comment } from '@/lib/types'
import { IonIcon, IonItem, IonItemOption, IonItemOptions, IonItemSliding, IonLabel, IonText } from '@ionic/react'
import { chevronCollapse, chevronCollapseSharp, chevronDown, chevronUp } from 'ionicons/icons'
import { useState } from 'react'
import AnimateHeight from 'react-animate-height'
import { preprocessHtml } from '@/lib/utils'
import './rainbow.css'

const ANIMATE_DURATION = 256

interface CommentItemProps {
  comment: Comment
  level?: number
  collapseTopLevelComment?: () => void
}

export default function CommentItem({ comment, level = 0, collapseTopLevelComment }: CommentItemProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const height = isCollapsed ? 0 : 'auto'
  const collapseThread = collapseTopLevelComment ?? (() => setIsCollapsed(true))

  return (
    <>
      <IonItemSliding>
        <IonItem
          id={String(comment.id)}
          style={{
            'paddingInlineStart': `${level * 0.75}rem`,
            '--padding-start': 0,
            '--padding-end': 0,
            '--inner-padding-start': 0,
            '--inner-padding-end': 0,
          }}
        >
          <div
            className="top-2 absolute rounded-full w-0.5 h-[calc(100%-1rem)]"
            style={{ backgroundColor: `var(--rainbow-depth-${level % 7})` }}
          />

          <div className="px-4 py-2 w-full">
            <IonLabel>
              <p>
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    switch=""
                    className="hidden"
                    checked={isCollapsed}
                    onChange={e => setIsCollapsed(e.target.checked)}
                  />
                  {comment.user}
                  <span className="mx-2">&bull;</span>
                  {comment.time_ago}
                  <span className="ml-auto">
                    <IonIcon icon={isCollapsed ? chevronDown : chevronUp} />
                  </span>
                </label>
              </p>
              <AnimateHeight height={height} duration={ANIMATE_DURATION}>
                <IonText>
                  <div
                    className="text-[0.875rem] flex flex-col gap-[1lh]"
                    dangerouslySetInnerHTML={{ __html: preprocessHtml(comment.content) }}
                  />
                </IonText>
              </AnimateHeight>
            </IonLabel>
          </div>
        </IonItem>

        <IonItemOptions>
          <IonItemOption onClick={collapseThread}>
            <IonIcon slot="icon-only" ios={chevronCollapse} md={chevronCollapseSharp} />
          </IonItemOption>
        </IonItemOptions>
      </IonItemSliding>

      {comment.comments.map(reply => (
        <AnimateHeight key={reply.id} height={height} duration={ANIMATE_DURATION}>
          <CommentItem
            comment={reply}
            level={level + 1}
            collapseTopLevelComment={collapseThread}
          />
        </AnimateHeight>
      ))}
    </>
  )
}
