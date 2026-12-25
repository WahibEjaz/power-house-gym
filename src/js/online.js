// Members in Firebase. Loaded only when somebody uses an account.
import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { connectDatabaseEmulator, getDatabase, onValue, orderByKey, query, ref, startAt, update } from 'firebase/database'

// These values are public by design. The rules in database.rules.json protect the data.
const app = initializeApp({
  apiKey: 'AIzaSyCjsXRdp0PQ-CbwcXna9OaHeKJXfI6kKsQ',
  authDomain: 'codealpha-taskmanager.firebaseapp.com',
  projectId: 'codealpha-taskmanager',
  appId: '1:189100281013:web:40d7ea8a414e7cb69c82fc',
  databaseURL: 'https://codealpha-taskmanager-default-rtdb.firebaseio.com',
})
const auth = getAuth(app)
const db = getDatabase(app)
if (process.env.EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectDatabaseEmulator(db, '127.0.0.1', 9000)
}

export const online = {
  watchLogin: onChange => onAuthStateChanged(auth, onChange),
  logIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
  signUp: async (email, password) => (await createUserWithEmailAndPassword(auth, email, password)).user,
  reset: email => sendPasswordResetEmail(auth, email),
  logOut: () => signOut(auth),
  watch: (path, onChange, onDenied) => onValue(ref(db, `gym/${path}`), found => onChange(found.val()), onDenied),
  watchFrom: (path, first, onChange, onDenied) => onValue(query(ref(db, `gym/${path}`), orderByKey(), startAt(first)), found => onChange(found.val()), onDenied),
  update: changes => update(ref(db, 'gym'), changes),
}

const MESSAGES = {
  'auth/invalid-credential': 'The email or password is wrong.',
  'auth/wrong-password': 'The email or password is wrong.',
  'auth/user-not-found': 'The email or password is wrong.',
  'auth/invalid-email': 'That email address is not complete.',
  'auth/email-already-in-use': 'There is already an account with this email. Log in instead.',
  'auth/weak-password': 'Use at least 8 characters.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'There is no connection. Check your internet and try again.',
}
export const explain = error => MESSAGES[error?.code] ?? (/permission/i.test(`${error?.code}${error?.message}`) ? 'That did not work. Someone may have taken the last place.' : 'Something went wrong. Try again in a moment.')
