/** The current (fictional) user. Phone number comes from the auth store. */
export const ME = {
  id: 'me',
  firstName: 'سارة',
  lastName: 'الخطيب',
  username: 'sara_demo',
} as const;

export const meFullName = `${ME.firstName} ${ME.lastName}`;
