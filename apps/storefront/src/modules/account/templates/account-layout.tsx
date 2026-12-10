import React from "react"

import { HttpTypes } from "@medusajs/types"
import { CONTAINER } from "@modules/layout/site-map"

import AccountHeading from "../components/account-heading"
import AccountSidebar from "../components/account-sidebar"

// Account frame (+accountPage in design/pug/components/account/account.pug): heading, side column, content
const AccountLayout = ({
  customer,
  unreadMessages,
  children,
}: {
  customer: HttpTypes.StoreCustomer
  unreadMessages: number
  children: React.ReactNode
}) => {
  return (
    <div
      className={`${CONTAINER} py-gutter-xl md:py-section flex flex-col gap-gutter-xl`}
      data-testid="account-page"
    >
      <AccountHeading />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col">
          <AccountSidebar customer={customer} unreadMessages={unreadMessages} />
        </div>
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-gutter-xl min-w-0">
          {children}
        </div>
      </div>
    </div>
  )
}

export default AccountLayout
