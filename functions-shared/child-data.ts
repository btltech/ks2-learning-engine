import { commit, documentName, fieldFilter, firestoreValue } from './firebase-admin';

/**
 * Finds and deletes everything stored about one child, apart from the profile
 * document itself. The caller deletes the profile last, so a failure part-way
 * leaves the parent able to press Delete again.
 */

const PAGE_SIZE = 300;
const MAX_WRITES = 400; // Firestore allows 500 per commit.

const base = (projectId: string) =>
  `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents`;

async function request(accessToken: string, url: string, body?: unknown): Promise<any> {
  const response = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data: any = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || data?.[0]?.error?.message || 'Unable to read child data');
  return data;
}

async function deleteAll(projectId: string, accessToken: string, names: string[]): Promise<void> {
  for (let index = 0; index < names.length; index += MAX_WRITES) {
    await commit(projectId, accessToken, names.slice(index, index + MAX_WRITES).map((name) => ({ delete: name })));
  }
}

async function deleteSubcollections(projectId: string, accessToken: string, path: string): Promise<void> {
  const url = `${base(projectId)}/${path}`;
  const { collectionIds = [] } = await request(accessToken, `${url}:listCollectionIds`, { pageSize: 100 });
  for (const collectionId of collectionIds as string[]) {
    // Deleting each page before asking again means the first page is always the next one.
    for (;;) {
      const page = await request(
        accessToken,
        `${url}/${encodeURIComponent(collectionId)}?pageSize=${PAGE_SIZE}&mask.fieldPaths=__name__`,
      );
      const names = ((page.documents || []) as Array<{ name: string }>).map((document) => document.name);
      if (names.length === 0) break;
      await deleteAll(projectId, accessToken, names);
      if (!page.nextPageToken) break;
    }
  }
}

async function findNames(
  projectId: string,
  accessToken: string,
  collectionId: string,
  where: Record<string, unknown>,
): Promise<string[]> {
  const rows = await request(accessToken, `${base(projectId)}:runQuery`, {
    structuredQuery: {
      select: { fields: [{ fieldPath: '__name__' }] },
      from: [{ collectionId }],
      where,
      limit: PAGE_SIZE,
    },
  });
  return (rows as any[]).map((row) => row?.document?.name).filter((name): name is string => typeof name === 'string');
}

async function deleteMatching(
  projectId: string,
  accessToken: string,
  collectionId: string,
  field: string,
  childId: string,
): Promise<void> {
  for (;;) {
    const names = await findNames(projectId, accessToken, collectionId, fieldFilter(field, 'EQUAL', childId));
    await deleteAll(projectId, accessToken, names);
    if (names.length < PAGE_SIZE) return;
  }
}

export async function deleteChildData(projectId: string, accessToken: string, childId: string): Promise<void> {
  await deleteSubcollections(projectId, accessToken, `users/${childId}`);
  await deleteSubcollections(projectId, accessToken, `notifications/${childId}`);
  await deleteMatching(projectId, accessToken, 'gameSessions', 'userId', childId);
  await deleteMatching(projectId, accessToken, 'homeworkSubmissions', 'studentId', childId);

  const classes = await findNames(
    projectId,
    accessToken,
    'teacherClasses',
    fieldFilter('studentIds', 'ARRAY_CONTAINS', childId),
  );
  await commit(projectId, accessToken, [
    ...classes.map((document) => ({
      transform: {
        document,
        fieldTransforms: [
          { fieldPath: 'studentIds', removeAllFromArray: { values: [firestoreValue(childId)] } },
          { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
        ],
      },
    })),
    { delete: documentName(projectId, `gameProfiles/${childId}`) },
    { delete: documentName(projectId, `leaderboard/${childId}`) },
    { delete: documentName(projectId, `aiUsage/${childId}`) },
  ]);
}

/** Deletes the child's sign-in. A sign-in that is already gone counts as deleted. */
export async function deleteAuthUser(projectId: string, accessToken: string, uid: string): Promise<void> {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/accounts:delete`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ localId: uid }),
    },
  );
  if (response.ok) return;
  const data: any = await response.json().catch(() => ({}));
  if (/USER_NOT_FOUND/.test(data?.error?.message || '')) return;
  throw new Error('Unable to delete the child sign-in');
}
