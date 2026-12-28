export interface Story {
  id: number
  title: string
  points: number
  user: string
  time: number
  time_ago: string
  comments_count: number
  type: 'link'
  url: string
  domain: string
  content?: string
  comments: Comment[]
}

export interface Comment {
  id: number
  level: number
  user: string
  time: number
  time_ago: string
  content: string
  comments: Comment[]
}
