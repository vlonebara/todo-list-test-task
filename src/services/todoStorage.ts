import type { Todo, TodoList, TodoWorkspace } from '../types/todo'
import { MAIN_LIST_ID, MAIN_LIST_NAME } from '../constants/todoLists'

const STORAGE_KEY = 'punkt-todo-list-v1'

function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false

  const todo = value as Record<string, unknown>

  return (
    typeof todo.id === 'string' &&
    typeof todo.text === 'string' &&
    typeof todo.completed === 'boolean' &&
    typeof todo.createdAt === 'number' &&
    Number.isFinite(todo.createdAt)
  )
}

export function loadTodoWorkspace(): TodoWorkspace {
  try {
    const storedWorkspace = window.localStorage.getItem(STORAGE_KEY)
    if (!storedWorkspace) return createDefaultWorkspace()

    const parsedWorkspace: unknown = JSON.parse(storedWorkspace)

    if (Array.isArray(parsedWorkspace)) {
      return {
        lists: [{ id: MAIN_LIST_ID, name: MAIN_LIST_NAME, todos: parsedWorkspace.filter(isTodo) }],
        activeListId: MAIN_LIST_ID,
      }
    }

    if (!isRecord(parsedWorkspace)) return createDefaultWorkspace()

    const lists = readLists(parsedWorkspace.lists)
    const mainList = lists.find((list) => list.id === MAIN_LIST_ID)

    if (!mainList) {
      lists.unshift({ id: MAIN_LIST_ID, name: MAIN_LIST_NAME, todos: [] })
    }

    const storedActiveListId = parsedWorkspace.activeListId
    const activeListId =
      typeof storedActiveListId === 'string' && lists.some((list) => list.id === storedActiveListId)
        ? storedActiveListId
        : MAIN_LIST_ID

    return { lists, activeListId }
  } catch {
    return createDefaultWorkspace()
  }
}

export function saveTodoWorkspace(workspace: TodoWorkspace): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace))
  } catch {
    return
  }
}

function createDefaultWorkspace(): TodoWorkspace {
  return {
    lists: [{ id: MAIN_LIST_ID, name: MAIN_LIST_NAME, todos: [] }],
    activeListId: MAIN_LIST_ID,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readLists(value: unknown): TodoList[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((item): TodoList[] => {
    if (!isRecord(item)) return []
    if (typeof item.id !== 'string' || typeof item.name !== 'string' || !Array.isArray(item.todos)) {
      return []
    }

    return [{
      id: item.id,
      name: item.name,
      todos: item.todos.filter(isTodo),
    }]
  })
}
