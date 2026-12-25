"use client";



import { usePathname } from "next/navigation";

import { useEffect, useState } from "react";

import { PageLoader } from "./PageLoader";



function isInternalNav(href: string, pathname: string) {

  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {

    return false;

  }

  if (href.startsWith("http")) {

    try {

      const url = new URL(href);

      if (url.origin !== window.location.origin) return false;

      return url.pathname !== pathname;

    } catch {

      return false;

    }

  }

  const path = href.split("?")[0];

  return path !== pathname;

}



export function NavigationProvider({ children }: { children: React.ReactNode }) {

  const pathname = usePathname();

  const [navigating, setNavigating] = useState(false);



  useEffect(() => {

    setNavigating(false);

  }, [pathname]);



  useEffect(() => {

    const onClick = (e: MouseEvent) => {

      const anchor = (e.target as HTMLElement).closest("a");

      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");

      if (!href || !isInternalNav(href, pathname)) return;

      setNavigating(true);

    };



    const onSubmit = (e: Event) => {

      const form = e.target as HTMLFormElement;

      if (form.tagName !== "FORM" || form.method?.toLowerCase() === "get") return;

      setNavigating(true);

    };



    document.addEventListener("click", onClick, true);

    document.addEventListener("submit", onSubmit, true);

    return () => {

      document.removeEventListener("click", onClick, true);

      document.removeEventListener("submit", onSubmit, true);

    };

  }, [pathname]);



  return (

    <>

      {navigating && <PageLoader />}

      {children}

    </>

  );

}

