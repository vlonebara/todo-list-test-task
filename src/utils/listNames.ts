import type { TodoList } from '../types/todo'

export function listNameExists(
  lists: TodoList[],
  name: string,
  excludedListId?: string,
): boolean {
  const normalizedName = normalizeListName(name)

  return lists.some(
    (list) =>
      list.id !== excludedListId && normalizeListName(list.name) === normalizedName,
  )
}

function normalizeListName(name: string): string {
  return name.trim().toLocaleLowerCase('ru-RU')
}
