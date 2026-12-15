/** A user of the app. The backend never sends the password back. */
export interface User {
  id: number;
  login: string;
  password?: string;
  token: string;
}
