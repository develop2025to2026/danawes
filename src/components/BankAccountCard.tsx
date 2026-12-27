import { useState } from 'react'
import { Check, Copy, Landmark, Wallet } from 'lucide-react'
import { SITE_BANK_ACCOUNTS, SITE_BANK_INSTRUCTIONS } from '../lib/site-config'
import type { SiteBankAccount } from '../lib/site-config'

/** One account tile with its own copy button. */
function AccountTile({ account }: { account: SiteBankAccount }) {
  const [copied, setCopied] = useState(false)
  const number = account.accountNumber.replace(/\s+/g, '')

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(number)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard may be blocked (permissions); fall back to manual selection.
      setCopied(false)
    }
  }

  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-extrabold text-slate-900">
            {account.bank}
            <span className="font-medium text-slate-500"> — {account.branch} Branch</span>
          </h3>
          <p className="mt-0.5 text-xs font-semibold text-slate-500">
            ගිණුම් හිමිකරු: <span className="text-slate-700">{account.accountName}</span>
          </p>
        </div>
        {account.bank === "People's Bank" && (
          <span className="shrink-0 rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold text-violet-700">
            ප්‍රධාන ගිණුම
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 break-all text-base font-extrabold tracking-wide text-slate-900">
          {account.accountNumber}
        </p>
        <button
          type="button"
          onClick={() => void copyNumber()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-violet-200 bg-white px-3 py-1.5 text-xs font-bold text-violet-700 transition hover:border-violet-300 hover:bg-violet-50"
          aria-label={`Copy ${account.bank} account number`}
        >
          {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  )
}

/**
 * "Pay to this account" card. The bank accounts are the CODE-defined site
 * facts (src/lib/site-config.ts) — all three accounts are always shown,
 * independent of the database. Students copy any one of them, deposit the
 * monthly fee and send the slip on WhatsApp.
 */
export function BankAccountCard() {
  return (
    <section className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:p-6">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
          <Landmark size={23} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-bold text-slate-900">පන්ති ගාස්තු ගෙවීම</h2>
            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
              Manual bank payment
            </span>
          </div>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            පහත සඳහින් බැංකු ගිණුම්වලින් ඕනෑම එකකට මාසික පන්ති ගාස්තුව තැන්පත් කළ හැක.
          </p>

          <div className="mt-4 grid gap-3">
            {SITE_BANK_ACCOUNTS.map((a) => (
              <AccountTile key={a.accountNumber} account={a} />
            ))}
          </div>

          <p className="mt-4 whitespace-pre-line rounded-xl bg-violet-50/60 p-4 text-sm leading-6 text-slate-600">
            {SITE_BANK_INSTRUCTIONS}
          </p>

          <p className="mt-3 flex items-start gap-2 text-xs text-slate-500">
            <Wallet size={14} className="mt-0.5 shrink-0 text-violet-500" />
            ගෙවීම WhatsApp එකෙන් එවූ පසු සර් විසින් ok කරන තුරු පන්ති ප්‍රවේශය ලැබෙන්නේ නෑ.
          </p>
        </div>
      </div>
    </section>
  )
}
