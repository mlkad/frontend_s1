import { combineSlices, type ThunkDispatch, type UnknownAction } from '@reduxjs/toolkit'
import type { ThunkExtra } from '@/shared/lib/store'
import { sessionSlice } from '@/entities/session'
import { projectSlice } from '@/entities/project'
import { taskSlice } from '@/entities/task'
import { notificationSlice } from '@/entities/notification'
import { analyticsSlice } from '@/entities/metric'
import { preferencesSlice } from '@/entities/preference'

export const rootReducer = combineSlices(sessionSlice, projectSlice, taskSlice, notificationSlice, analyticsSlice, preferencesSlice)

export type RootState = ReturnType<typeof rootReducer>
export type AppDispatch = ThunkDispatch<RootState, ThunkExtra, UnknownAction>
