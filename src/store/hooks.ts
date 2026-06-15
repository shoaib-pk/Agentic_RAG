// src/store/hooks.ts
// Yeh sirf ek baar likhte hain — poori app mein inhi hooks ko use karo
// Direct useDispatch/useSelector ki jagah yeh use karo — types automatic milti hain

import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux'
import type { RootState, AppDispatch } from './index'

export const useAppDispatch: () => AppDispatch                 = useDispatch
export const useAppSelector: TypedUseSelectorHook<RootState>   = useSelector