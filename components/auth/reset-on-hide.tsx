"use client"

import { Fragment, type ReactNode, useLayoutEffect, useState } from "react"

/**
 * Starts its children afresh each time their page is left.
 *
 * With `cacheComponents`, Next.js hides pages instead of unmounting them, so
 * typed codes, "trust this device" and open dialogs showing backup codes would
 * otherwise still be there for the next person using the browser.
 */
export function ResetOnHide({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0)

  useLayoutEffect(() => {
    return () => {
      setVisit((current) => current + 1)
    }
  }, [])

  return <Fragment key={visit}>{children}</Fragment>
}
