export function accountName(user) {
  const given = user?.user_metadata?.name
  return typeof given === 'string' ? given.trim() : ''
}

export function firstName(user) {
  const name = accountName(user)
  if (!name) return ''
  return name.split(/\s+/)[0]
}

export function accountLabel(user) {
  return accountName(user) || user?.email || ''
}
