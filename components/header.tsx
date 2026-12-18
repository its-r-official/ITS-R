import Link from "next/link";
export function Header() {
  return <header className="topbar"><Link className="brand" href="/"><span className="brand-mark">EB</span><span>Eligible <b>Basis</b></span></Link><nav><Link href="/#plans">Plans</Link><Link href="/login">Sign in</Link><Link className="nav-cta" href="/register">Create account</Link></nav></header>;
}
