import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppShell } from '@/components/AppShell';
import NotFound from '@/pages/not-found';
import Home from '@/pages/home';
import JourneyPage from '@/pages/journey';
import ChapterPage from '@/pages/chapter';
import Safarnama from '@/pages/safarnama';
import JourneyComplete from '@/pages/journey-complete';
import TablePage from '@/pages/table';
import StoryPage from '@/pages/story';
import ShareStoryPage from '@/pages/share-story';
import RecipeBookPage from '@/pages/recipe-book';
import BeginPage from '@/pages/begin';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });

function ScrollTop({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <div key={location} ref={() => window.scrollTo(0, 0)}>{children}</div>;
}

function Router() {
  return (
    <AppShell>
      <RoutedErrorBoundary>
        <ScrollTop>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/safarnama" component={Safarnama} />
            <Route path="/journey/:journeyId/complete" component={JourneyComplete} />
            <Route path="/begin" component={BeginPage} />
            <Route path="/recipes" component={RecipeBookPage} />
            <Route path="/stories/share" component={ShareStoryPage} />
            <Route path="/stories/:storyId" component={StoryPage} />
            <Route path="/journey/:journeyId/chapter/:chapterId/table" component={TablePage} />
            <Route path="/journey/:journeyId/chapter/:chapterId" component={ChapterPage} />
            <Route path="/journey/:journeyId" component={JourneyPage} />
            <Route component={NotFound} />
          </Switch>
        </ScrollTop>
      </RoutedErrorBoundary>
    </AppShell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
