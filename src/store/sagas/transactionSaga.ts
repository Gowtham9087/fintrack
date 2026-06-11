import { call, put, takeLatest } from "redux-saga/effects";
import { transactionApi } from "../../api";
import { 
  fetchTransactionsStart, 
  fetchTransactionsSuccess, 
  fetchTransactionsFailure 
} from "../slices/transactionsSlice";

function* fetchTransactionsWorker(): Generator<any, void, any> {
  try {
    const response = yield call(transactionApi.getAll);
    yield put(fetchTransactionsSuccess(response.data));
  } catch (error) {
    yield put(fetchTransactionsFailure("Failed to fetch transactions"));
  }
}

export function* transactionWatcherSaga() {
  yield takeLatest(fetchTransactionsStart.type, fetchTransactionsWorker);
}