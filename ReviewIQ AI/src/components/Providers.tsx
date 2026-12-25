"use client";



import { NavigationProvider } from "./NavigationProvider";



export function Providers({ children }: { children: React.ReactNode }) {

  return <NavigationProvider>{children}</NavigationProvider>;

}

