import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-background px-4">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <div className="rounded-lg bg-gradient-primary p-3">
          <Sparkles className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-gradient-primary text-7xl font-bold">404</h1>
        <p className="text-2xl font-semibold text-foreground">Oops! Page not found</p>
        <p className="text-muted-foreground">
          This page doesn&apos;t exist, but plenty of good news does.
        </p>
        <Button asChild size="lg">
          <Link to="/">Back to good news</Link>
        </Button>
      </div>
    </main>
  );
};

export default NotFound;
