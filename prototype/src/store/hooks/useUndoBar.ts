import { useCallback, useState } from 'react'

export type UndoItem = {
  label: string
  expiresAt: number
  undo: () => void
}

export function useUndoBar() {
  const [undoItem, setUndoItem] = useState<UndoItem | null>(null)

  const clear = useCallback(() => setUndoItem(null), [])

  const push = useCallback((label: string, undoFn: () => void) => {
    setUndoItem({
      label,
      expiresAt: Date.now() + 30_000,
      undo: undoFn,
    })
  }, [])

  return { undoItem, pushUndo: push, clearUndo: clear }
}

