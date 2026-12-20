import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import { SKILL_MASTER_LIST } from '../utils/skillMasterList';

const COLLECTION = 'masterSkills';

function toList(val) {
  if (Array.isArray(val)) return val;
  if (val && typeof val === 'object') return Object.values(val);
  return [];
}

function sortActiveTaxonomy(categories = []) {
  return categories
    .filter((cat) => cat && cat.isActive !== false)
    .map((cat) => ({
      ...cat,
      subcategories: toList(cat.subcategories)
        .filter((sub) => sub && sub.isActive !== false)
        .map((sub) => ({
          ...sub,
          id: sub.id || sub.name,
          skills: toList(sub.skills).filter((sk) => sk && sk.isActive !== false),
        }))
        .sort((a, b) => (a.order || 0) - (b.order || 0)),
    }))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
}

function sortAllTaxonomy(categories = []) {
  return categories
    .filter(Boolean)
    .map((cat) => ({
      ...cat,
      isActive: cat.isActive !== false,
      subcategories: toList(cat.subcategories)
        .filter(Boolean)
        .map((sub) => ({
          ...sub,
          id: sub.id || sub.name,
          isActive: sub.isActive !== false,
          skills: toList(sub.skills).map((sk) => ({
            ...sk,
            isActive: sk.isActive !== false,
          })),
        }))
        .sort((a, b) => (a.order || 0) - (b.order || 0)),
    }))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
}

export function slugifyMasterId(value = '') {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/**
 * Fetches the active 3-level Master Skill List from Firestore `masterSkills`.
 * Falls back safely to the local `SKILL_MASTER_LIST` if Firestore is not configured,
 * not yet seeded, or unavailable.
 */
export async function getMasterSkillCatalog() {
  if (!isFirebaseConfigured || !db) {
    return sortActiveTaxonomy(SKILL_MASTER_LIST);
  }

  try {
    const snap = await getDocs(collection(db, COLLECTION));
    if (snap.empty) {
      return sortActiveTaxonomy(SKILL_MASTER_LIST);
    }
    const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const active = sortActiveTaxonomy(docs);
    return active.length > 0 ? active : sortActiveTaxonomy(SKILL_MASTER_LIST);
  } catch {
    return sortActiveTaxonomy(SKILL_MASTER_LIST);
  }
}

/**
 * Fetches the full Master Skill List (including inactive skills) for Admin management.
 * Merges any unseeded default categories from SKILL_MASTER_LIST so admins always see
 * the complete catalog.
 */
export async function getAllMasterSkillCatalog() {
  if (!isFirebaseConfigured || !db) {
    return sortAllTaxonomy(SKILL_MASTER_LIST);
  }

  try {
    const snap = await getDocs(collection(db, COLLECTION));
    if (snap.empty) {
      return sortAllTaxonomy(SKILL_MASTER_LIST);
    }
    const firestoreDocs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const existingIds = new Set(firestoreDocs.map((d) => d.id));
    const merged = [
      ...firestoreDocs,
      ...SKILL_MASTER_LIST.filter((cat) => !existingIds.has(cat.id)),
    ];
    return sortAllTaxonomy(merged);
  } catch {
    return sortAllTaxonomy(SKILL_MASTER_LIST);
  }
}

/**
 * Retrieves active skills for a given category + subcategory.
 * Reads from the loaded Firestore `masterSkills` catalog first, checks an optional
 * `subcategories/{subcategoryId}/skills` subcollection if `sub.skills` is missing,
 * and falls back to the canonical local `SKILL_MASTER_LIST` if needed.
 */
export async function getSubcategorySkills(categoryId, subcategoryId, catalog = SKILL_MASTER_LIST) {
  const cat = (catalog || []).find((c) => c.id === categoryId);
  const sub = (cat?.subcategories || []).find((s) => s.id === subcategoryId);

  if (sub && Array.isArray(sub.skills) && sub.skills.length > 0) {
    return sub.skills.filter((sk) => sk && sk.isActive !== false);
  }

  if (isFirebaseConfigured && db && categoryId && subcategoryId) {
    try {
      const subSkillsSnap = await getDocs(
        collection(db, COLLECTION, categoryId, 'subcategories', subcategoryId, 'skills')
      );
      if (!subSkillsSnap.empty) {
        return subSkillsSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((sk) => sk && sk.isActive !== false);
      }
    } catch {
      // Ignore subcollection read errors and fall back cleanly
    }
  }

  if (sub && sub.skills === undefined) {
    const localCat = SKILL_MASTER_LIST.find((c) => c.id === categoryId);
    const localSub = (localCat?.subcategories || []).find((s) => s.id === subcategoryId);
    if (Array.isArray(localSub?.skills)) {
      return localSub.skills.filter((sk) => sk && sk.isActive !== false);
    }
  }

  return [];
}

/**
 * Idempotently seeds any missing category documents into Firestore `masterSkills`
 * without overwriting or deleting existing categories, subcategories, or skills.
 */
export async function ensureMasterSkillsSeeded() {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) return false;

  let createdAny = false;
  for (const category of SKILL_MASTER_LIST) {
    const ref = doc(db, COLLECTION, category.id);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...category,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      createdAny = true;
    }
  }
  return createdAny;
}

/**
 * Ensures a single category document exists in Firestore `masterSkills`.
 * If it only existed in the local SKILL_MASTER_LIST fallback, writes it first.
 */
async function ensureCategoryDocExists(categoryId) {
  const ref = doc(db, COLLECTION, categoryId);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return { ref, data: snap.data() };
  }

  const localCat = SKILL_MASTER_LIST.find((c) => c.id === categoryId);
  if (!localCat) {
    throw new Error('Target category does not exist in masterSkills.');
  }

  const payload = {
    ...localCat,
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(ref, payload);
  return { ref, data: localCat };
}

/**
 * Adds a new main category to Firestore `masterSkills` (Admin only).
 */
export async function addMasterCategory({ name, description = '' }) {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) {
    throw new Error('Authentication and Firebase configuration are required.');
  }
  const cleanName = String(name || '').trim();
  if (cleanName.length < 2) {
    throw new Error('Category name must be at least 2 characters.');
  }

  await ensureMasterSkillsSeeded();
  const catalog = await getAllMasterSkillCatalog();

  const duplicateName = catalog.some(
    (cat) => cat.name.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicateName) {
    throw new Error(`Category "${cleanName}" already exists.`);
  }

  const baseId = slugifyMasterId(cleanName) || `category-${Date.now()}`;
  const existingIds = new Set(catalog.map((c) => c.id));
  let cleanId = baseId;
  let counter = 2;
  while (existingIds.has(cleanId)) {
    cleanId = `${baseId}-${counter}`;
    counter += 1;
  }

  const maxOrder = catalog.reduce((max, c) => Math.max(max, Number(c.order) || 0), 0);
  const newCategory = {
    id: cleanId,
    name: cleanName,
    description: String(description || '').trim(),
    order: maxOrder + 1,
    isActive: true,
    subcategories: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, COLLECTION, cleanId), newCategory);
  return newCategory;
}

/**
 * Updates an existing main category name (Admin only).
 */
export async function updateMasterCategoryName({ categoryId, name }) {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) {
    throw new Error('Authentication and Firebase configuration are required.');
  }
  const cleanName = String(name || '').trim();
  if (cleanName.length < 2) {
    throw new Error('Category name must be at least 2 characters.');
  }

  await ensureMasterSkillsSeeded();
  const catalog = await getAllMasterSkillCatalog();
  const duplicateName = catalog.some(
    (cat) => cat.id !== categoryId && cat.name.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicateName) {
    throw new Error(`Another category named "${cleanName}" already exists.`);
  }

  const { ref } = await ensureCategoryDocExists(categoryId);
  await updateDoc(ref, {
    name: cleanName,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Adds a new subcategory under an existing category (Admin only).
 */
export async function addMasterSubcategory({ categoryId, name }) {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) {
    throw new Error('Authentication and Firebase configuration are required.');
  }
  const cleanName = String(name || '').trim();
  if (cleanName.length < 2) {
    throw new Error('Subcategory name must be at least 2 characters.');
  }

  await ensureMasterSkillsSeeded();
  const { ref, data } = await ensureCategoryDocExists(categoryId);
  const subcategories = Array.isArray(data.subcategories) ? data.subcategories : [];

  const duplicateName = subcategories.some(
    (sub) => sub.name.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicateName) {
    throw new Error(`Subcategory "${cleanName}" already exists in this category.`);
  }

  const baseId = slugifyMasterId(cleanName) || `sub-${Date.now()}`;
  const existingIds = new Set(subcategories.map((s) => s.id));
  let cleanId = baseId;
  let counter = 2;
  while (existingIds.has(cleanId)) {
    cleanId = `${baseId}-${counter}`;
    counter += 1;
  }

  const maxOrder = subcategories.reduce((max, s) => Math.max(max, Number(s.order) || 0), 0);
  const newSubcategory = {
    id: cleanId,
    name: cleanName,
    order: maxOrder + 1,
    isActive: true,
    skills: [],
  };

  await updateDoc(ref, {
    subcategories: [...subcategories, newSubcategory],
    updatedAt: serverTimestamp(),
  });

  return newSubcategory;
}

/**
 * Updates an existing subcategory name (Admin only).
 */
export async function updateMasterSubcategoryName({ categoryId, subcategoryId, name }) {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) {
    throw new Error('Authentication and Firebase configuration are required.');
  }
  const cleanName = String(name || '').trim();
  if (cleanName.length < 2) {
    throw new Error('Subcategory name must be at least 2 characters.');
  }

  await ensureMasterSkillsSeeded();
  const { ref, data } = await ensureCategoryDocExists(categoryId);
  const subcategories = Array.isArray(data.subcategories) ? data.subcategories : [];

  const duplicateName = subcategories.some(
    (sub) => sub.id !== subcategoryId && sub.name.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicateName) {
    throw new Error(`Another subcategory named "${cleanName}" already exists in this category.`);
  }

  const updatedSubcategories = subcategories.map((sub) =>
    sub.id === subcategoryId ? { ...sub, name: cleanName } : sub
  );

  await updateDoc(ref, {
    subcategories: updatedSubcategories,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Safely appends a new non-duplicate skill to an existing category/subcategory
 * in Firestore `masterSkills`, making the catalog expandable over time.
 */
export async function addSkillToMasterCatalog({ categoryId, subcategoryId, skill }) {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) {
    throw new Error('Authentication and Firebase configuration are required.');
  }
  const cleanName = String(skill?.name || '').trim();
  if (cleanName.length < 2) {
    throw new Error('Skill name must be at least 2 characters.');
  }

  await ensureMasterSkillsSeeded();
  const catalog = await getAllMasterSkillCatalog();

  const existingIds = new Set();
  for (const cat of catalog) {
    for (const sub of cat.subcategories || []) {
      for (const sk of sub.skills || []) {
        existingIds.add(sk.id);
        if (sk.name.trim().toLowerCase() === cleanName.toLowerCase()) {
          throw new Error(`Skill "${cleanName}" already exists in "${cat.name} -> ${sub.name}".`);
        }
      }
    }
  }

  const baseId = slugifyMasterId(skill?.id || cleanName) || `skill-${Date.now()}`;
  let cleanId = baseId;
  let counter = 2;
  while (existingIds.has(cleanId)) {
    cleanId = `${baseId}-${counter}`;
    counter += 1;
  }

  const { ref, data } = await ensureCategoryDocExists(categoryId);
  const subcategories = Array.isArray(data.subcategories) ? data.subcategories : [];
  const targetSubExists = subcategories.some((sub) => sub.id === subcategoryId);
  if (!targetSubExists) {
    throw new Error('Target subcategory does not exist in this category.');
  }

  const newSkill = {
    id: cleanId,
    name: cleanName,
    level: skill?.level || 'Beginner-Friendly',
    isActive: true,
    synonyms: Array.isArray(skill?.synonyms) ? skill.synonyms : [],
  };

  const updatedSubcategories = subcategories.map((sub) => {
    if (sub.id !== subcategoryId) return sub;
    return {
      ...sub,
      skills: [...(sub.skills || []), newSkill],
    };
  });

  await updateDoc(ref, {
    subcategories: updatedSubcategories,
    updatedAt: serverTimestamp(),
  });

  return newSkill;
}

/**
 * Updates an individual skill's name, level, or active status (Admin only).
 */
export async function updateMasterSkill({ categoryId, subcategoryId, skillId, name, level, isActive }) {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) {
    throw new Error('Authentication and Firebase configuration are required.');
  }

  await ensureMasterSkillsSeeded();
  const catalog = await getAllMasterSkillCatalog();

  if (name !== undefined) {
    const cleanName = String(name || '').trim();
    if (cleanName.length < 2) {
      throw new Error('Skill name must be at least 2 characters.');
    }
    for (const cat of catalog) {
      for (const sub of cat.subcategories || []) {
        for (const sk of sub.skills || []) {
          if (sk.id !== skillId && sk.name.trim().toLowerCase() === cleanName.toLowerCase()) {
            throw new Error(`Another skill named "${cleanName}" already exists.`);
          }
        }
      }
    }
  }

  const { ref, data } = await ensureCategoryDocExists(categoryId);
  const subcategories = Array.isArray(data.subcategories) ? data.subcategories : [];

  const updatedSubcategories = subcategories.map((sub) => {
    if (sub.id !== subcategoryId) return sub;
    return {
      ...sub,
      skills: (sub.skills || []).map((sk) => {
        if (sk.id !== skillId) return sk;
        return {
          ...sk,
          name: name !== undefined ? String(name).trim() : sk.name,
          level: level !== undefined ? level : sk.level || 'Beginner-Friendly',
          isActive: isActive !== undefined ? Boolean(isActive) : sk.isActive !== false,
        };
      }),
    };
  });

  await updateDoc(ref, {
    subcategories: updatedSubcategories,
    updatedAt: serverTimestamp(),
  });
}

