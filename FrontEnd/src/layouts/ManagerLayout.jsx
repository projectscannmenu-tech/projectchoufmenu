import WorkspaceLayout from './WorkspaceLayout.jsx';
import { ManagerEstablishmentProvider } from '../features/manager/ManagerEstablishmentContext.jsx'; // ⚠️ adapte le chemin

export default function ManagerLayout() {
  return (
    <ManagerEstablishmentProvider>
      <WorkspaceLayout role="manager" />
    </ManagerEstablishmentProvider>
  );
}