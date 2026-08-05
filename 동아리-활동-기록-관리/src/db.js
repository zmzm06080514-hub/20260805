import { INITIAL_ACTIVITIES } from './data.js';

const LOCAL_STORAGE_KEY = 'club_activities_v1';

/**
 * Initialize Local DB (localStorage) with sample data if empty
 */
export async function initDB() {
  const local = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!local) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_ACTIVITIES));
    return INITIAL_ACTIVITIES;
  }
  try {
    const parsed = JSON.parse(local);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_ACTIVITIES));
      return INITIAL_ACTIVITIES;
    }
    return parsed;
  } catch {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_ACTIVITIES));
    return INITIAL_ACTIVITIES;
  }
}

/**
 * Get all activities from localStorage
 */
export async function getActivities() {
  const local = localStorage.getItem(LOCAL_STORAGE_KEY);
  let list = [];
  if (local) {
    try {
      list = JSON.parse(local);
    } catch {
      list = INITIAL_ACTIVITIES;
    }
  } else {
    list = INITIAL_ACTIVITIES;
  }

  // Sort by date descending
  return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Add a new activity
 */
export async function addActivity(act) {
  const newActivity = {
    ...act,
    id: 'act-' + Date.now()
  };

  const current = await getActivities();
  const updated = [newActivity, ...current];
  saveToLocalStorage(updated);

  return newActivity;
}

/**
 * Update an existing activity
 */
export async function updateActivity(updatedAct) {
  const current = await getActivities();
  const updatedList = current.map((item) => (item.id === updatedAct.id ? updatedAct : item));
  saveToLocalStorage(updatedList);

  return updatedAct;
}

/**
 * Delete an activity by ID
 */
export async function deleteActivity(id) {
  const current = await getActivities();
  const updatedList = current.filter((item) => item.id !== id);
  saveToLocalStorage(updatedList);
}

/**
 * Reset database back to default initial sample data
 */
export async function resetDBData() {
  saveToLocalStorage(INITIAL_ACTIVITIES);
  return INITIAL_ACTIVITIES;
}

/**
 * Export backup JSON file
 */
export async function exportBackupJSON() {
  const list = await getActivities();
  const jsonStr = JSON.stringify(list, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `symmetry_activities_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Import backup JSON string
 */
export async function importBackupJSON(jsonStr) {
  try {
    const data = JSON.parse(jsonStr);
    if (!Array.isArray(data)) throw new Error('Invalid JSON array structure');

    const validItems = data.filter((item) => item.title && item.date && item.category);
    if (validItems.length === 0) throw new Error('No valid activity records found');

    saveToLocalStorage(validItems);
    return validItems;
  } catch (err) {
    throw new Error('백업 파일 형식이 올바르지 않습니다: ' + err.message);
  }
}

// LocalStorage helpers
function saveToLocalStorage(data) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
}

