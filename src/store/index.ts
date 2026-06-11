import { configureStore, Middleware, isAction } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import { all } from "redux-saga/effects";

import transactionsReducer from "./slices/transactionsSlice";
import budgetReducer from "./slices/budgetSlice";
import { userSlice, uiSlice } from "./slices/uiSlice";
import { transactionWatcherSaga } from "./sagas/transactionSaga";

interface TypedAction {
  type: string;
  payload?: unknown;
}

const loggerMiddleware: Middleware = (store) => (next) => (action) => {
  if (process.env.NODE_ENV === "development" && isAction(action)) {
    const typedAction = action as TypedAction;
    console.group(`%c Action: ${typedAction.type}`, "color: #4ade80");
    console.log("Prev State:", store.getState());
    console.log("Action:", action);
    const result = next(action);
    console.log("Next State:", store.getState());
    console.groupEnd();
    return result;
  }
  return next(action);
};

// 1. Combine all sagas
function* rootSaga() {
  yield all([
    transactionWatcherSaga(),
  ]);
}

// 2. Create the saga middleware
const sagaMiddleware = createSagaMiddleware();

// 3. Configure store
export const store = configureStore({
  reducer: {
    transactions: transactionsReducer,
    budgets: budgetReducer,
    user: userSlice.reducer,
    ui: uiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ thunk: true })
      .concat(sagaMiddleware)
      .concat(loggerMiddleware),
  devTools: process.env.NODE_ENV !== "production",
});

// 4. Run the saga
sagaMiddleware.run(rootSaga);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;                     