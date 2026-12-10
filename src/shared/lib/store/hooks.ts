import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit'
import { useDispatch } from 'react-redux'
import type { ThunkExtra } from './types'

export type CoreDispatch = ThunkDispatch<unknown, ThunkExtra, UnknownAction>

export const useAppDispatch = useDispatch.withTypes<CoreDispatch>()
