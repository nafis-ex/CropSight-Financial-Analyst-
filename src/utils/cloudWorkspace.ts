import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CompanyProfile, FinancialPeriod, PeerCompanyEntry } from '../types/financial';

export interface CloudWorkspaceSummary {
  id: string;
  companyName: string;
  industry: string;
  currency: string;
  scale: 'actual' | 'thousands' | 'millions';
  periodsCount: number;
  profile: CompanyProfile;
  periods: FinancialPeriod[];
  peers: PeerCompanyEntry[];
  updatedAtLabel: string;
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length > 0 ? cleaned : 'workspace_1';
}

export async function upsertUserAccount(
  user: User,
  provider: 'google' | 'password'
): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = (user.displayName || user.email.split('@')[0] || 'Corp Sight User')
    .trim()
    .slice(0, 100);
  const email = user.email.trim().slice(0, 200);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email,
        displayName,
        provider,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        email,
        displayName,
        provider,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function saveWorkspaceToCloud(
  user: User,
  profile: CompanyProfile,
  periods: FinancialPeriod[],
  peers: PeerCompanyEntry[],
  workspaceId = 'active_workspace'
): Promise<string> {
  if (!user.emailVerified) {
    throw new Error('Please verify your email address before syncing workspaces to the cloud.');
  }

  const safeWorkspaceId = sanitizeId(workspaceId);
  const path = `users/${user.uid}/workspaces/${safeWorkspaceId}`;
  const ref = doc(db, 'users', user.uid, 'workspaces', safeWorkspaceId);

  const boundedPeriods = periods.slice(0, 24);
  const boundedPeers = peers.slice(0, 20);
  const companyName = (profile.name || 'Untitled Company').trim().slice(0, 120);
  const industry = (profile.industry || 'General Corporate').trim().slice(0, 80);
  const currency = (profile.currency || 'USD').trim().slice(0, 10);
  const scale: 'actual' | 'thousands' | 'millions' =
    profile.scale === 'actual' || profile.scale === 'thousands' || profile.scale === 'millions'
      ? profile.scale
      : 'millions';

  const sanitizedProfile: CompanyProfile = {
    ...profile,
    name: companyName,
    industry,
    currency,
    scale,
  };

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        companyName,
        industry,
        currency,
        scale,
        periodsCount: boundedPeriods.length,
        profile: JSON.parse(JSON.stringify(sanitizedProfile)),
        periods: JSON.parse(JSON.stringify(boundedPeriods)),
        peers: JSON.parse(JSON.stringify(boundedPeers)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        companyName,
        industry,
        currency,
        scale,
        periodsCount: boundedPeriods.length,
        profile: JSON.parse(JSON.stringify(sanitizedProfile)),
        periods: JSON.parse(JSON.stringify(boundedPeriods)),
        peers: JSON.parse(JSON.stringify(boundedPeers)),
        updatedAt: serverTimestamp(),
      });
    }
    return safeWorkspaceId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listUserWorkspaces(user: User): Promise<CloudWorkspaceSummary[]> {
  const collectionPath = `users/${user.uid}/workspaces`;
  try {
    const q = query(
      collection(db, 'users', user.uid, 'workspaces'),
      where('ownerId', '==', user.uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.updatedAt?.toDate ? data.updatedAt.toDate() : null;
      return {
        id: d.id,
        companyName: String(data.companyName || 'Workspace'),
        industry: String(data.industry || ''),
        currency: String(data.currency || 'USD'),
        scale: (data.scale as 'actual' | 'thousands' | 'millions') || 'millions',
        periodsCount: Number(data.periodsCount || 0),
        profile: data.profile as CompanyProfile,
        periods: (data.periods as FinancialPeriod[]) || [],
        peers: (data.peers as PeerCompanyEntry[]) || [],
        updatedAtLabel: ts ? ts.toLocaleString() : 'Just now',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

export async function deleteCloudWorkspace(user: User, workspaceId: string): Promise<void> {
  const safeId = sanitizeId(workspaceId);
  const path = `users/${user.uid}/workspaces/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'workspaces', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
