export type Role = 'user' | 'admin';

/** The signed-in user as the app knows them. The only source of identity and role. */
export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  emailVerified: boolean;
};
