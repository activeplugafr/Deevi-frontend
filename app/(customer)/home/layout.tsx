import React, { ReactNode } from 'react'

const HomeLayout = ({children}: {children: ReactNode}) => {
  return (
    <div
     className="-ml-6 -mr-6 relative isolate overflow-hidden bg-cover bg-center px-5 py-6 sm:px-7 sm:py-8 space-y-6 h-[50vh]"
  style={{
    backgroundImage: "url('/banner.jpg')",
  }}
    >
        {children}
    </div>
  )
}

export default HomeLayout