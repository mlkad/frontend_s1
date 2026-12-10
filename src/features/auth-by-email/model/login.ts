import { toErrorMessage } from '@/shared/api'
import { tokenStorage } from '@/shared/lib/storage'
import { createAppAsyncThunk } from '@/shared/lib/store'
import { sessionApi, userReceived } from '@/entities/session'

export interface LoginCredentials {
  email: string
  password: string
}

export const loginByEmail = createAppAsyncThunk(
  'auth/loginByEmail',
  async (credentials: LoginCredentials, { extra, dispatch, rejectWithValue }) => {
    try {
      const { token, user } = await sessionApi.login(extra.http, credentials)
      tokenStorage.set(token)
      dispatch(userReceived(user))
      return user
    } catch (error) {
      return rejectWithValue(toErrorMessage(error))
    }
  },
)
