import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_OVERRIDES_KEY = 'passport_profile_overrides_v1';

export interface ProfileOverride {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
}

type ProfileOverridesMap = Record<string, ProfileOverride>;

async function readOverridesMap(): Promise<ProfileOverridesMap> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_OVERRIDES_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as ProfileOverridesMap;
  } catch {
    return {};
  }
}

export async function loadProfileOverride(
  userId: number,
): Promise<ProfileOverride | null> {
  const map = await readOverridesMap();
  const entry = map[String(userId)];
  if (
    !entry ||
    typeof entry.firstName !== 'string' ||
    typeof entry.lastName !== 'string' ||
    typeof entry.username !== 'string' ||
    typeof entry.email !== 'string'
  ) {
    return null;
  }
  return entry;
}

export async function saveProfileOverride(
  userId: number,
  override: ProfileOverride,
): Promise<void> {
  try {
    const map = await readOverridesMap();
    map[String(userId)] = override;
    await AsyncStorage.setItem(PROFILE_OVERRIDES_KEY, JSON.stringify(map));
  } catch {
    // Fail safely so in-memory profile updates still succeed.
  }
}
