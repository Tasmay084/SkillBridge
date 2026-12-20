import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import {
  addMasterCategory,
  addMasterSubcategory,
  addSkillToMasterCatalog,
  getAllMasterSkillCatalog,
} from './masterSkillService';

const COLLECTION = 'skillSuggestions';

function assertDbReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Check your .env.local settings.');
  }
}

export async function submitSkillSuggestion({
  proposedSkillName,
  categoryId,
  categoryName,
  subcategoryId,
  subcategoryName,
  description,
  providerUid,
  providerName,
}) {
  assertDbReady();
  if (!auth?.currentUser || auth.currentUser.uid !== providerUid) {
    throw new Error('You must be signed in as the provider to suggest a skill.');
  }

  const cleanName = String(proposedSkillName || '').trim();
  const cleanDescription = String(description || '').trim();
  if (cleanName.length < 2 || cleanName.length > 100) {
    throw new Error('Proposed skill name must be between 2 and 100 characters.');
  }
  if (!categoryId || !subcategoryId) {
    throw new Error('Please select both a main category and a subcategory.');
  }
  if (cleanDescription.length < 5 || cleanDescription.length > 500) {
    throw new Error('Please provide a brief explanation (5 to 500 characters).');
  }

  // Prevent suggesting a skill that already exists in the central Master Skill List
  const catalog = await getAllMasterSkillCatalog();
  for (const cat of catalog) {
    for (const sub of cat.subcategories || []) {
      const existing = (sub.skills || []).find(
        (sk) => sk.name.trim().toLowerCase() === cleanName.toLowerCase()
      );
      if (existing) {
        throw new Error(
          `"${existing.name}" already exists in the Master Skill List (${cat.name} → ${sub.name}).`
        );
      }
    }
  }

  const docRef = await addDoc(collection(db, COLLECTION), {
    proposedSkillName: cleanName,
    categoryId: String(categoryId).trim(),
    categoryName: String(categoryName || categoryId).trim(),
    subcategoryId: String(subcategoryId).trim(),
    subcategoryName: String(subcategoryName || subcategoryId).trim(),
    description: cleanDescription,
    providerUid: auth.currentUser.uid,
    providerName: String(providerName || auth.currentUser.displayName || 'Community Provider').trim(),
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function getProviderSkillSuggestions(providerUid) {
  assertDbReady();
  if (!providerUid) return [];

  const q = query(collection(db, COLLECTION), where('providerUid', '==', providerUid));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

export async function getAllSkillSuggestions() {
  assertDbReady();
  const snap = await getDocs(collection(db, COLLECTION));
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const orderMap = { pending: 0, approved: 1, rejected: 2 };
  return items.sort((a, b) => {
    const statusDiff = (orderMap[a.status] ?? 3) - (orderMap[b.status] ?? 3);
    if (statusDiff !== 0) return statusDiff;
    return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
  });
}

export async function approveSkillSuggestion({
  suggestion,
  targetCategoryId,
  targetSubcategoryId,
  newCategoryName = '',
  newSubcategoryName = '',
  approvedSkillName = '',
  level = 'Beginner-Friendly',
}) {
  assertDbReady();
  if (!auth?.currentUser) {
    throw new Error('Administrator authentication is required.');
  }
  if (!suggestion?.id) {
    throw new Error('Invalid suggestion record.');
  }

  let resolvedCategoryId = targetCategoryId || suggestion.categoryId;
  let resolvedSubcategoryId = targetSubcategoryId || suggestion.subcategoryId;

  if (newCategoryName && newCategoryName.trim()) {
    const createdCat = await addMasterCategory({ name: newCategoryName.trim() });
    resolvedCategoryId = createdCat.id;
    resolvedSubcategoryId = '';
  }

  if (newSubcategoryName && newSubcategoryName.trim()) {
    const createdSub = await addMasterSubcategory({
      categoryId: resolvedCategoryId,
      name: newSubcategoryName.trim(),
    });
    resolvedSubcategoryId = createdSub.id;
  }

  if (!resolvedCategoryId || !resolvedSubcategoryId) {
    throw new Error('A target category and subcategory are required to approve a skill.');
  }

  const finalSkillName = String(approvedSkillName || suggestion.proposedSkillName || '').trim();
  const createdSkill = await addSkillToMasterCatalog({
    categoryId: resolvedCategoryId,
    subcategoryId: resolvedSubcategoryId,
    skill: {
      name: finalSkillName,
      level,
    },
  });

  await updateDoc(doc(db, COLLECTION, suggestion.id), {
    status: 'approved',
    approvedCategoryId: resolvedCategoryId,
    approvedSubcategoryId: resolvedSubcategoryId,
    approvedSkillId: createdSkill.id,
    approvedSkillName: createdSkill.name,
    reviewedBy: auth.currentUser.uid,
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    categoryId: resolvedCategoryId,
    subcategoryId: resolvedSubcategoryId,
    skill: createdSkill,
  };
}

export async function rejectSkillSuggestion({ suggestionId, reviewNote = '' }) {
  assertDbReady();
  if (!auth?.currentUser) {
    throw new Error('Administrator authentication is required.');
  }
  if (!suggestionId) {
    throw new Error('Invalid suggestion ID.');
  }

  await updateDoc(doc(db, COLLECTION, suggestionId), {
    status: 'rejected',
    reviewNote: String(reviewNote || '').trim().slice(0, 300),
    reviewedBy: auth.currentUser.uid,
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

