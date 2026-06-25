import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rohith Dharavathu - AI Engineer",
  description: "AI Engineer building production LLM applications, agentic workflows, RAG systems, Databricks automation, and observable AI platforms.",
  openGraph: {
    title: "Rohith Dharavathu - AI Engineer",
    description: "AI Engineer building production LLM applications, agentic workflows, RAG systems, Databricks automation, and observable AI platforms.",
    type: "website",
    url: "https://rohithdharavathu.dev",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rohith Dharavathu - AI Engineer",
    description: "AI Engineer building production LLM applications, agentic workflows, RAG systems, Databricks automation, and observable AI platforms.",
  },
  robots: "index, follow",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=DM+Mono:wght@400;500&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full">
        {children}
      </body>
    </html>
  );
}


