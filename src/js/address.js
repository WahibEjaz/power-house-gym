// Where the database is. The content of the site can be read by everyone, so the public pages do not load Firebase.
export const DATABASE = 'https://codealpha-taskmanager-default-rtdb.firebaseio.com'
export const CONTENT = process.env.EMULATOR ? 'http://127.0.0.1:9000/gym/site.json?ns=codealpha-taskmanager-default-rtdb' : `${DATABASE}/gym/site.json`
