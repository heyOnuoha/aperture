/** A user row in the admin console. */
export interface IAdminUser {
  id: string;
  email: string;
  credits: number;
  isAdmin: boolean;
  refreshedOn: string;
}
