import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import { getUserProfile } from './userService';
import { SKILL_MASTER_LIST } from '../utils/skillMasterList';

const COLLECTION = 'skillListings';

function assertDbReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Check your .env.local settings.');
  }
}

function resolveMasterTaxonomyIds(data = {}) {
  const rawCategory = (data.categoryId || data.category || '').trim();
  const rawSubcategory = (data.subcategoryId || data.subcategoryName || '').trim();
  const rawSkill = (data.skillId || data.masterSkillId || data.skillName || '').trim();

  let matchedCategory = SKILL_MASTER_LIST.find(
    (cat) => cat.id === rawCategory || cat.name.toLowerCase() === rawCategory.toLowerCase()
  );
  let matchedSubcategory = null;
  let matchedSkill = null;

  if (matchedCategory) {
    matchedSubcategory = matchedCategory.subcategories.find(
      (sub) => sub.id === rawSubcategory || sub.name.toLowerCase() === rawSubcategory.toLowerCase()
    );
    if (matchedSubcategory && rawSkill) {
      matchedSkill = matchedSubcategory.skills.find(
        (sk) => sk.id === rawSkill || sk.name.toLowerCase() === rawSkill.toLowerCase()
      );
    }
    if (!matchedSkill && rawSkill) {
      for (const sub of matchedCategory.subcategories) {
        const found = sub.skills.find(
          (sk) => sk.id === rawSkill || sk.name.toLowerCase() === rawSkill.toLowerCase()
        );
        if (found) {
          matchedSubcategory = sub;
          matchedSkill = found;
          break;
        }
      }
    }
  } else if (rawSkill) {
    for (const cat of SKILL_MASTER_LIST) {
      for (const sub of cat.subcategories) {
        const found = sub.skills.find(
          (sk) => sk.id === rawSkill || sk.name.toLowerCase() === rawSkill.toLowerCase()
        );
        if (found) {
          matchedCategory = cat;
          matchedSubcategory = sub;
          matchedSkill = found;
          break;
        }
      }
      if (matchedSkill) break;
    }
  }

  const categoryId = matchedCategory?.id || rawCategory;
  const categoryName = matchedCategory?.name || (data.categoryName || '').trim() || rawCategory;
  const subcategoryId = matchedSubcategory?.id || (data.subcategoryId || '').trim();
  const subcategoryName =
    matchedSubcategory?.name || (data.subcategoryName || '').trim() || subcategoryId;
  const skillId = matchedSkill?.id || (data.skillId || data.masterSkillId || '').trim();
  const masterSkillId = skillId;
  const skillName = matchedSkill?.name || (data.skillName || '').trim();

  return {
    category: categoryId || categoryName,
    categoryId,
    categoryName,
    subcategoryId,
    subcategoryName,
    skillId,
    masterSkillId,
    skillName,
  };
}

function normalizeListingPayload(data) {
  const pricingType = data.pricingType || 'free-exchange';
  const parsedPrice = pricingType === 'paid' ? Number(data.price) || 0 : 0;
  const teachingMode = data.teachingMode || 'in-person';
  const taxonomy = resolveMasterTaxonomyIds(data);

  return {
    title: data.title.trim(),
    ...taxonomy,
    description: data.description.trim(),
    experienceLevel: data.experienceLevel || 'Beginner-Friendly',
    teachTopics: data.teachTopics.trim(),
    exchangeTopics: data.exchangeTopics.trim(),
    teachingMode,
    location: teachingMode === 'online' ? 'Online' : data.location.trim(),
    pricingType,
    price: parsedPrice,
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
  };
}

export async function createSkillListing(providerUid, providerProfile, formData) {
  assertDbReady();
  if (!auth?.currentUser || auth.currentUser.uid !== providerUid) {
    throw new Error('Unauthorized: Listing owner UID must match the authenticated user.');
  }

  const freshProfile = await getUserProfile(auth.currentUser.uid);
  const resolvedName =
    freshProfile?.fullName?.trim() ||
    providerProfile?.fullName?.trim() ||
    auth.currentUser.displayName?.trim() ||
    'Community Provider';
  const resolvedLocation =
    freshProfile?.location?.trim() || providerProfile?.location?.trim() || '';

  const payload = normalizeListingPayload(formData);

  const docRef = await addDoc(collection(db, COLLECTION), {
    ...payload,
    providerUid: auth.currentUser.uid,
    providerName: resolvedName,
    providerLocation: resolvedLocation || payload.location,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function updateSkillListing(listingId, formData) {
  assertDbReady();
  const payload = normalizeListingPayload(formData);
  const ref = doc(db, COLLECTION, listingId);

  await updateDoc(ref, {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleSkillListingStatus(listingId, nextIsActive) {
  assertDbReady();
  const ref = doc(db, COLLECTION, listingId);
  await updateDoc(ref, {
    isActive: Boolean(nextIsActive),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteSkillListing(listingId) {
  assertDbReady();
  const ref = doc(db, COLLECTION, listingId);
  await deleteDoc(ref);
}

export async function getProviderListings(providerUid) {
  assertDbReady();
  const q = query(collection(db, COLLECTION), where('providerUid', '==', providerUid));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

export async function getActiveSkillListings() {
  assertDbReady();
  const q = query(collection(db, COLLECTION), where('isActive', '==', true));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

