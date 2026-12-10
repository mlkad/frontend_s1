import { toErrorMessage } from '@/shared/api'
import { createAppAsyncThunk } from '@/shared/lib/store'
import { sessionApi, userReceived, type User } from '@/entities/session'

export type ProfileChanges = Partial<Pick<User, 'name' | 'jobTitle' | 'avatarColor'>>

export const updateProfile = createAppAsyncThunk(
  'profile/update',
  async (changes: ProfileChanges, { extra, dispatch, rejectWithValue }) => {
    try {
      const user = await sessionApi.updateMe(extra.http, changes)
      dispatch(userReceived(user))
      return user
    } catch (error) {
      return rejectWithValue(toErrorMessage(error))
    }
  },
)
