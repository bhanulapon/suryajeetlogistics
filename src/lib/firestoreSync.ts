import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  CustomerShipment,
  SavedAddress,
  SupportTicket,
} from '../data/userPortalData';

export interface PersistedCustomerPortalData {
  shipments: CustomerShipment[];
  addresses: SavedAddress[];
  tickets: SupportTicket[];
}

export async function loadCustomerPortalData(
  uid: string
): Promise<PersistedCustomerPortalData> {
  const shipmentsPath = `users/${uid}/shipments`;
  const addressesPath = `users/${uid}/addresses`;
  const ticketsPath = `users/${uid}/tickets`;

  let shipments: CustomerShipment[] = [];
  let addresses: SavedAddress[] = [];
  let tickets: SupportTicket[] = [];

  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'shipments'), limit(50)));
    shipments = snap.docs.map((d) => d.data() as CustomerShipment);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, shipmentsPath);
  }

  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'addresses'), limit(50)));
    addresses = snap.docs.map((d) => d.data() as SavedAddress);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, addressesPath);
  }

  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'tickets'), limit(50)));
    tickets = snap.docs.map((d) => d.data() as SupportTicket);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ticketsPath);
  }

  return { shipments, addresses, tickets };
}

export async function saveCustomerShipment(
  uid: string,
  shipment: CustomerShipment
): Promise<void> {
  const path = `users/${uid}/shipments/${shipment.trackingId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'shipments', shipment.trackingId), shipment);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveCustomerAddress(
  uid: string,
  address: SavedAddress
): Promise<void> {
  const path = `users/${uid}/addresses/${address.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'addresses', address.id), address);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAllCustomerAddresses(
  uid: string,
  addresses: SavedAddress[]
): Promise<void> {
  const path = `users/${uid}/addresses`;
  try {
    const batch = writeBatch(db);
    for (const addr of addresses.slice(0, 50)) {
      batch.set(doc(db, 'users', uid, 'addresses', addr.id), addr);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCustomerAddress(
  uid: string,
  addressId: string
): Promise<void> {
  const path = `users/${uid}/addresses/${addressId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCustomerTicket(
  uid: string,
  ticket: SupportTicket
): Promise<void> {
  const path = `users/${uid}/tickets/${ticket.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'tickets', ticket.id), ticket);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
