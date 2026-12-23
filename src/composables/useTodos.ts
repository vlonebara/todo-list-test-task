import { computed, ref, watch } from 'vue'
import { MAIN_LIST_ID, MAIN_LIST_NAME } from '../constants/todoLists'
import { loadTodoWorkspace, saveTodoWorkspace } from '../services/todoStorage'
import type { TodoList } from '../types/todo'
import { listNameExists } from '../utils/listNames'

export function useTodos() {
  const workspace = ref(loadTodoWorkspace())
  const lists = computed(() => workspace.value.lists)
  const selectedListId = computed(() => workspace.value.activeListId)
  const activeList = computed<TodoList | undefined>(() =>
    workspace.value.lists.find((list) => list.id === workspace.value.activeListId),
  )
  const todos = computed(() => activeList.value?.todos ?? [])

  const activeCount = computed(() => todos.value.filter((todo) => !todo.completed).length)
  const completedCount = computed(() => todos.value.filter((todo) => todo.completed).length)

  watch(
    workspace,
    (currentWorkspace) => saveTodoWorkspace(currentWorkspace),
    { deep: true },
  )

  function addTodo(text: string) {
    const list = activeList.value
    const cleanText = text.trim()
    if (!cleanText || !list) return

    list.todos.unshift({
      id: createTodoId(),
      text: cleanText,
      completed: false,
      createdAt: Date.now(),
    })
  }

  function toggleTodo(id: string) {
    const todo = activeList.value?.todos.find((item) => item.id === id)
    if (todo) todo.completed = !todo.completed
  }

  function removeTodo(id: string) {
    const list = activeList.value
    if (!list) return

    list.todos = list.todos.filter((todo) => todo.id !== id)
  }

  function selectList(id: string) {
    if (workspace.value.lists.some((list) => list.id === id)) {
      workspace.value.activeListId = id
    }
  }

  function createList(name: string) {
    const cleanName = name.trim()
    if (!cleanName) return

    if (listNameExists(workspace.value.lists, cleanName)) return

    const newList: TodoList = {
      id: createTodoId(),
      name: cleanName,
      todos: [],
    }

    workspace.value.lists.push(newList)
    workspace.value.activeListId = newList.id
  }

  function renameList(id: string, name: string) {
    const cleanName = name.trim()
    const list = workspace.value.lists.find((item) => item.id === id)
    if (!list || !cleanName || listNameExists(workspace.value.lists, cleanName, id)) return

    list.name = cleanName
  }

  function deleteList(id: string) {
    if (!workspace.value.lists.some((list) => list.id === id)) return

    workspace.value.lists = workspace.value.lists.filter((list) => list.id !== id)

    if (!workspace.value.lists.some((list) => list.id === MAIN_LIST_ID)) {
      workspace.value.lists.unshift({ id: MAIN_LIST_ID, name: MAIN_LIST_NAME, todos: [] })
    }

    if (!workspace.value.lists.some((list) => list.id === workspace.value.activeListId)) {
      workspace.value.activeListId = MAIN_LIST_ID
    }
  }

  return {
    lists,
    selectedListId,
    activeList,
    todos,
    activeCount,
    completedCount,
    addTodo,
    toggleTodo,
    removeTodo,
    selectList,
    createList,
    renameList,
    deleteList,
  }
}

function createTodoId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
