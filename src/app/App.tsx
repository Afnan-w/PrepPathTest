import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './Layout';
import { Spinner } from '../components/ui';
import { appConfig } from '../config/app.config';

const Landing = lazy(() => import('../pages/Landing'));
const Help = lazy(() => import('../pages/Help'));
const Legal = lazy(() => import('../pages/Legal'));
const Auth = lazy(() => import('../pages/Auth'));
const Onboarding = lazy(() => import('../pages/Onboarding'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const Tests = lazy(() => import('../pages/Tests'));
const TestRunner = lazy(() => import('../pages/TestRunner'));
const Results = lazy(() => import('../pages/Results'));
const Trainer = lazy(() => import('../pages/Trainer'));
const Notebook = lazy(() => import('../pages/Notebook'));
const Writing = lazy(() => import('../pages/Writing'));
const Speaking = lazy(() => import('../pages/Speaking'));
const Tutor = lazy(() => import('../pages/Tutor'));
const Admin = lazy(() => import('../pages/Admin'));
const NotFound = lazy(() => import('../pages/NotFound'));

export function App() {
  return (
    <Suspense fallback={<div className="p-10"><Spinner label={`Loading ${appConfig.name}…`} /></div>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Landing />} />
          <Route path="help/:exam" element={<Help />} />
          <Route path="privacy" element={<Legal kind="privacy" />} />
          <Route path="terms" element={<Legal kind="terms" />} />
          <Route path="cookies" element={<Legal kind="cookies" />} />
          <Route path="auth" element={<Auth />} />
          <Route path="onboarding" element={<Onboarding />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="tests" element={<Tests />} />
          <Route path="tests/:testId" element={<TestRunner />} />
          <Route path="results/:attemptId" element={<Results />} />
          <Route path="trainer" element={<Trainer />} />
          <Route path="notebook" element={<Notebook />} />
          <Route path="writing" element={<Writing />} />
          <Route path="speaking" element={<Speaking />} />
          <Route path="tutor" element={<Tutor />} />
          <Route path="admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
