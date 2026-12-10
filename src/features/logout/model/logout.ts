import { tokenStorage } from '@/shared/lib/storage'
import { createAppAsyncThunk, sessionCleared } from '@/shared/lib/store'

export const logout = createAppAsyncThunk('auth/logout', async (_: void, { dispatch }) => {
  tokenStorage.clear()
  dispatch(sessionCleared())
})
