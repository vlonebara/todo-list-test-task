export interface Todo {
  id: string
  text: string
  completed: boolean
  createdAt: number
}

export interface TodoList {
  id: string
  name: string
  todos: Todo[]
}

export interface TodoWorkspace {
  lists: TodoList[]
  activeListId: string
}

export type TodoFilter = 'all' | 'active' | 'completed'
