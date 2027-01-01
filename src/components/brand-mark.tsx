import React from 'react';
export function BrandMark({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 64 64" className={className} aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="16" fill="#101218" stroke="#E8A84B" strokeOpacity=".55"/><path d="M14 37v-10m8 18V19m8 32V13m8 38V21m8 16V27" stroke="#F4C97A" strokeWidth="3" strokeLinecap="round"/><circle cx="51" cy="13" r="3" fill="#5CC8A0"/></svg>;
}
