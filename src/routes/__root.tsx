import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HeadContent, Link, Outlet, Scripts, createRootRouteWithContext } from "@tanstack/react-router";
import type { ReactNode } from "react";
import appCss from "../styles.css?url";
import { Footer, SiteHeader } from "@/components/ui";
function NotFound(){return <main className="mx-auto grid min-h-[70vh] max-w-3xl place-items-center px-5 text-center"><div><p className="font-serif text-7xl font-bold">404</p><h1 className="mt-4 text-xl font-medium">That page is missing.</h1><p className="mt-2 text-muted-foreground">Let’s get you back to your revision.</p><Link to="/" className="mt-6 inline-flex rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">Return home</Link></div></main>}
export const Route=createRootRouteWithContext<{queryClient:QueryClient}>()({head:()=>({meta:[{charSet:"utf-8"},{name:"viewport",content:"width=device-width, initial-scale=1"},{name:"theme-color",content:"#f7f7f6"}],links:[{rel:"stylesheet",href:appCss},{rel:"preconnect",href:"https://fonts.googleapis.com"},{rel:"preconnect",href:"https://fonts.gstatic.com",crossOrigin:"anonymous"},{rel:"stylesheet",href:"https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&display=swap"},{rel:"icon",href:"/favicon.ico"}]}),shellComponent:Shell,component:Root,notFoundComponent:NotFound});
function Shell({children}:{children:ReactNode}){return <html lang="en"><head><HeadContent/></head><body>{children}<Scripts/></body></html>}
function Root(){const {queryClient}=Route.useRouteContext();return <QueryClientProvider client={queryClient}><SiteHeader/><Outlet/><Footer/></QueryClientProvider>}
