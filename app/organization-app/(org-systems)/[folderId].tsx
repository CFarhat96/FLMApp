// app/organization-app/(org-systems)/[folderId].tsx
import { useLocalSearchParams } from 'expo-router';
import { FolderView } from './index'; // ← Fixed: correct relative import

export default function FolderScreen() {
  const { folderId } = useLocalSearchParams<{ folderId: string }>();
  return <FolderView currentParentId={folderId ?? null} />;
}