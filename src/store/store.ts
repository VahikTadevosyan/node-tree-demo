import { applyMiddleware, combineReducers, compose, createStore } from 'redux'
import { thunk } from 'redux-thunk'
import { pagesReducer } from '../features/pages/model/pages.reducer'

const rootReducer = combineReducers({
  pages: pagesReducer,
})

export type RootState = ReturnType<typeof rootReducer>

declare global {
  interface Window {
    __REDUX_DEVTOOLS_EXTENSION_COMPOSE__?: typeof compose
  }
}

const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ ?? compose

export const store = createStore(rootReducer, composeEnhancers(applyMiddleware(thunk)))
