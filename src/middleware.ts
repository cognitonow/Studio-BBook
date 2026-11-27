import {NextResponse} from 'next/server';

export function middleware() {
  const res = NextResponse.next();

  // These headers are known to interfere with Firebase Authentication's redirect-based sign-in methods.
  // res.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  // res.headers.set('Cross-Origin-Embedder-Policy', 'require-corp');

  return res;
}
