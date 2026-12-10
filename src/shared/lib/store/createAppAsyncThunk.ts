import { createAsyncThunk } from '@reduxjs/toolkit'
import type { ThunkExtra } from './types'

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  extra: ThunkExtra
  rejectValue: string
}>()
